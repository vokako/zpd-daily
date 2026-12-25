"""ZPD Daily backend: serves today's cards, history and the learner profile, and
records the user's feedback on a card (v0.3: 已读 and 有用, two independent marks;
history returns every card in full with its reading record). v0.2 added the ZPD chat: the page stores the
key of its one dedicated chat here (chat.json) and logs each question it sends
(chat_log.json). The send itself happens in the page through the App SDK.

Data lives as JSON files in DATA_DIR (default: the app source's data/ folder),
written by scripts/refresh.py. Write paths: POST /feedback appends one event to
feedback.json (the next refresh folds it into the profile); POST /chat stores
the chat key or logs one sent question.
Binds 127.0.0.1 only and checks the gateway proxy signature on every route
except /health.
"""
import hashlib
import hmac
import json
import os
import re
import sys
import time
import urllib.parse
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT = int(os.environ.get("PORT", 9101))
APP_NAME = os.environ.get("KIROCREW_APP_NAME", "zpd-daily")
APP_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# The app's own data folder (<data home>/apps/<name>/data once installed); an
# update replaces the code and keeps this folder.
DATA_DIR = os.path.abspath(os.path.expanduser(os.environ.get("ZPD_DATA_DIR", os.path.join(APP_ROOT, "data"))))
os.makedirs(DATA_DIR, exist_ok=True)


def _import_once():
    """One-time move from an older data folder: when DATA_DIR/IMPORT_FROM names
    a folder, copy its top-level JSON / md files that are newer than ours, then
    rename the marker so it never runs again."""
    import shutil
    marker = os.path.join(DATA_DIR, "IMPORT_FROM")
    try:
        with open(marker, encoding="utf-8") as f:
            src = os.path.abspath(os.path.expanduser(f.read().strip()))
    except OSError:
        return
    copied = []
    if os.path.isdir(src) and src != DATA_DIR:
        for name in sorted(os.listdir(src)):
            a, b = os.path.join(src, name), os.path.join(DATA_DIR, name)
            if os.path.isfile(a) and name.endswith((".json", ".md")) and (
                    not os.path.exists(b) or os.path.getmtime(a) > os.path.getmtime(b)):
                shutil.copy2(a, b)
                copied.append(name)
    with open(marker + ".done", "w", encoding="utf-8") as f:
        f.write(f"{src}\n{datetime.now(CST).isoformat(timespec='seconds')}\n{' '.join(copied)}\n")
    os.remove(marker)
DAYS = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
TIME_RE = re.compile(r"^([01]\d|2[0-3]):([0-5]\d)$")
KEY_RE = re.compile(r"^[a-z0-9-]{1,24}$")
ABOUT = ("name", "role", "curious", "style", "search_terms", "areas", "notes_dir")
KINDS = ("read", "unread", "useful", "unuseful", "dislike", "undislike")
# feedback.json from v0.1 / v0.2 still holds these; they map onto the two marks
LEGACY = {"got": ("read",), "hard": ("read",), "easy": ("read",), "shift": ("read",), "deeper": ("read", "useful")}
SLOT_RE = re.compile(r"^[A-Za-z0-9._:-]{1,160}$")
SEND_STATUSES = ("dispatched", "queued", "unknown", "response-late", "refused", "transport-error", "opened")
CST = timezone(timedelta(hours=8))

try:
    from kiro_crew.apps.proxy_auth import verify_proxy_request as _sdk_verify
except Exception:  # noqa: BLE001 - fall back to the documented HMAC
    _sdk_verify = None


def _verify(header: str, method: str, target: str, body: bytes) -> bool:
    if _sdk_verify is not None:
        try:
            return bool(_sdk_verify(header, method=method, target=target, body=body))
        except Exception:  # noqa: BLE001
            return False
    secret = os.environ.get("KIROCREW_PROXY_SECRET", "")
    if not secret or ":" not in header:
        return False
    ts, sig = header.split(":", 1)
    try:
        if abs(time.time() - int(ts)) > 60:
            return False
    except ValueError:
        return False
    msg = f"{ts}:{method}:{target}:{hashlib.sha256(body).hexdigest()}"
    want = hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(want, sig)


def _load(name, default):
    try:
        with open(os.path.join(DATA_DIR, name), encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, ValueError):
        return default


def _save(name, data):
    path = os.path.join(DATA_DIR, name)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    os.replace(tmp, path)


def _marks(events):
    """item_id -> {"read": at, "useful": at}. 有用 implies 已读; 'clear' wipes both."""
    out = {}
    for e in events:
        d = out.setdefault(e.get("item_id"), {})
        at = e.get("at", "")
        for kind in LEGACY.get(e.get("kind"), (e.get("kind"),)):
            if kind == "clear":
                d.clear()
            elif kind == "read":
                d.setdefault("read", at)
            elif kind == "unread":
                d.pop("read", None)
                d.pop("useful", None)
            elif kind == "useful":
                d.setdefault("read", at)
                d.setdefault("useful", at)
                d.pop("dislike", None)
            elif kind == "unuseful":
                d.pop("useful", None)
            elif kind == "dislike":  # 不感兴趣: a failed recommendation; it rules out 有用
                d.setdefault("dislike", at)
                d.pop("useful", None)
            elif kind == "undislike":
                d.pop("dislike", None)
    return out


def _with_marks(it, marks):
    m = marks.get(it.get("id")) or {}
    return {**it, "read_at": m.get("read") or "", "useful_at": m.get("useful") or "", "dislike_at": m.get("dislike") or ""}


def _state() -> dict:
    today = _load("today.json", None)
    history = _load("history.json", [])
    profile = _load("profile.json", None)
    marks = _marks(_load("feedback.json", []))
    hist = [_with_marks(h, marks) for h in reversed(history)]
    if today:
        today = {**today, "items": [_with_marks(it, marks) for it in today.get("items", [])]}
    chat = _load("chat.json", {})
    return {"today": today, "history": hist, "profile": profile, "settings": _settings(),
            "paths": {"app_root": APP_ROOT, "data_dir": DATA_DIR},
            "profile_log": list(reversed(_load("profile_log.json", [])[-200:])),
            "chat": {"slot": chat.get("slot", ""), "setup": bool(chat.get("setup")),
                     "asked": len(_load("chat_log.json", []))}}


def _settings() -> dict:
    s = _load("settings.json", {})
    s.setdefault("explore_level", 3)
    s.setdefault("cards", 3)
    s.setdefault("classic", 1)
    s.setdefault("news_max", 0)
    s.setdefault("schedule", {"days": list(DAYS), "time": "07:00", "timezone": ""})
    return s


def _text(v, cap):
    return v.strip()[:cap] if isinstance(v, str) else ""


def _save_settings(req: dict) -> dict:
    """Partial update of settings.json from the page. Every field is checked;
    an unknown one is ignored."""
    cur = _settings()
    before = json.dumps(cur, sort_keys=True, ensure_ascii=False)
    old = {k: json.dumps(cur.get(k), sort_keys=True, ensure_ascii=False) for k in ABOUT}
    if "pause_when_unread" in req:
        if not isinstance(req["pause_when_unread"], bool):
            return {"ok": False, "error": "pause_when_unread must be true or false"}
        cur["pause_when_unread"] = req["pause_when_unread"]
    if "news_max" in req:
        nm = req["news_max"]
        if not isinstance(nm, int) or isinstance(nm, bool) or not 0 <= nm <= 3:
            return {"ok": False, "error": "news_max must be 0-3"}
        cur["news_max"] = nm
    if "classic" in req:
        c = req["classic"]
        if not isinstance(c, int) or isinstance(c, bool) or not 0 <= c <= 3:
            return {"ok": False, "error": "classic must be 0-3"}
        cur["classic"] = c
    if "cards" in req:
        n = req["cards"]
        if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= 8:
            return {"ok": False, "error": "cards must be 1-8"}
        cur["cards"] = n
    if "language" in req:
        if req["language"] not in ("auto", "zh", "en"):
            return {"ok": False, "error": "language must be auto, zh or en"}
        cur["language"] = req["language"]
    if "explore_level" in req:
        lvl = req["explore_level"]
        if not isinstance(lvl, int) or isinstance(lvl, bool) or not 0 <= lvl <= 5:
            return {"ok": False, "error": "explore_level must be 0-5"}
        cur["explore_level"] = lvl
    if "schedule" in req:
        sc = req["schedule"] if isinstance(req["schedule"], dict) else {}
        days = sc.get("days")
        if not isinstance(days, list) or not days or any(d not in DAYS for d in days):
            return {"ok": False, "error": "schedule.days must be a non-empty list of mon..sun"}
        if not isinstance(sc.get("time"), str) or not TIME_RE.match(sc["time"]):
            return {"ok": False, "error": "schedule.time must be HH:MM"}
        cur["schedule"] = {"days": [d for d in DAYS if d in days], "time": sc["time"],
                           "timezone": _text(sc.get("timezone"), 64), "job_id": _text(sc.get("job_id"), 80)}
    for k, cap in (("name", 80), ("role", 300), ("curious", 300), ("style", 300), ("notes_dir", 300), ("aws_filter", 200)):
        if k in req:
            cur[k] = _text(req[k], cap)
    if "tags" in req:
        # the page sends the user's own tags; the agent's tags stay unless named in drop_agent_tags
        mine = []
        for t in req["tags"] if isinstance(req["tags"], list) else []:
            name = _text((t or {}).get("name"), 30) if isinstance(t, dict) else ""
            if not name or t.get("kind") not in ("like", "avoid"):
                return {"ok": False, "error": "each tag needs a name and kind like|avoid"}
            if name.lower() not in {m["name"].lower() for m in mine}:
                mine.append({"name": name, "kind": t["kind"], "by": "user", "at": datetime.now(CST).isoformat(timespec="seconds")})
        names = {t["name"].lower() for t in mine}
        dropped = {str(x).lower() for x in req.get("drop_agent_tags") or [] if isinstance(x, str)}
        prev_tags = [t for t in cur.get("tags") or [] if isinstance(t, dict)]
        agent = [t for t in prev_tags if t.get("by") != "user" and t.get("name", "").lower() not in names | dropped]
        first = {(t["name"].lower(), t["kind"]): t.get("at") for t in prev_tags if t.get("by") == "user"}
        for t in mine:  # keep when a user tag was first set
            t["at"] = first.get((t["name"].lower(), t["kind"])) or t["at"]
        cur["tags"] = (mine + agent)[:40]
    if "search_terms" in req:
        terms = req["search_terms"] if isinstance(req["search_terms"], list) else []
        cur["search_terms"] = [t for t in (_text(x, 40) for x in terms) if t][:12]
    if "areas" in req:
        areas = []
        for a in req["areas"] if isinstance(req["areas"], list) else []:
            if not isinstance(a, dict) or not KEY_RE.match(str(a.get("key", ""))):
                return {"ok": False, "error": "each area needs a key of a-z, 0-9 or -"}
            kws = a.get("keywords") if isinstance(a.get("keywords"), list) else []
            areas.append({"key": a["key"], "label": _text(a.get("label"), 40) or a["key"],
                          "keywords": [k for k in (_text(x, 40) for x in kws) if k][:12]})
        cur["areas"] = areas[:12]
    # a 关于你 field the user changed by hand: the daily agent leaves it alone for a while
    now = datetime.now(CST).isoformat(timespec="seconds")
    edits = cur.setdefault("user_edits", {})
    for k in ABOUT:
        if json.dumps(cur.get(k), sort_keys=True, ensure_ascii=False) != old[k]:
            edits[k] = now
    if json.dumps(cur, sort_keys=True, ensure_ascii=False) == before:
        return {"ok": True, "settings": cur}
    _save("settings.json", cur)
    return {"ok": True, "settings": cur}


def _force(req: dict) -> dict:
    """The page is about to run the job for 「再来一批」: generate even with unread cards."""
    os.makedirs(os.path.join(DATA_DIR, "work"), exist_ok=True)
    with open(os.path.join(DATA_DIR, "work", "force_next"), "w", encoding="utf-8") as f:
        f.write(datetime.now(CST).isoformat(timespec="seconds"))
    return {"ok": True}


def _chat(req: dict) -> dict:
    """{"slot": key} remembers the dedicated chat; {"setup": key} records that the
    one-time setup message went to it; {"asked": text, "status": s, "item_id": id?}
    logs one question the page sent there."""
    now = datetime.now(CST).isoformat(timespec="seconds")
    if "setup" in req:
        chat = _load("chat.json", {})
        if not chat.get("slot") or req.get("setup") != chat["slot"]:
            return {"ok": False, "error": "unknown slot"}
        _save("chat.json", {**chat, "setup": now})
        return {"ok": True}
    if "slot" in req:
        slot = str(req.get("slot") or "")
        if not SLOT_RE.match(slot):
            return {"ok": False, "error": "bad slot"}
        old = _load("chat.json", {})
        if old.get("slot") != slot:
            _save("chat.json", {"slot": slot, "since": now, "previous": old.get("slot", "")})
        return {"ok": True}
    asked = str(req.get("asked") or "").strip()
    status = req.get("status")
    if not asked or status not in SEND_STATUSES:
        return {"ok": False, "error": "bad request"}
    log = _load("chat_log.json", [])
    log.append({"at": now, "item_id": str(req.get("item_id") or "")[:40], "question": asked[:500], "status": status})
    _save("chat_log.json", log[-500:])
    return {"ok": True}


def _feedback(req: dict) -> dict:
    item_id = str(req.get("item_id") or "")
    kind = req.get("kind")
    if kind not in KINDS or not item_id:
        return {"ok": False, "error": "bad request"}
    history = _load("history.json", [])
    card = next((h for h in history if h.get("id") == item_id), None)
    if card is None:
        return {"ok": False, "error": "item not found"}
    events = _load("feedback.json", [])
    events.append({"item_id": item_id, "kind": kind, "at": datetime.now(CST).isoformat(timespec="seconds"),
                   "area": card.get("area", ""), "topic_id": card.get("topic_id", ""),
                   "title": card.get("title", "")[:120]})
    _save("feedback.json", events[-2000:])
    return {"ok": True}


def _route(path: str) -> str:
    route = urllib.parse.urlparse(path).path.rstrip("/")
    for prefix in (f"/api/apps/{APP_NAME}", f"/apps/{APP_NAME}/api", "/api"):
        if route.startswith(prefix):
            return route[len(prefix):]
    return route


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):  # noqa: N802
        route = urllib.parse.urlparse(self.path).path.rstrip("/")
        if route in ("/health", "/api/health"):
            return self._json(200, {"status": "ok", "app": APP_NAME})
        if not _verify(self.headers.get("X-KiroCrew-Proxy", ""), "GET", self.path, b""):
            return self._json(401, {"error": "unauthorized"})
        if _route(self.path) == "/state":
            return self._json(200, _state())
        return self._json(404, {"error": "not found"})

    def do_POST(self):  # noqa: N802
        length = int(self.headers.get("Content-Length") or 0)
        if length > 16384:
            return self._json(413, {"error": "too large"})
        body = self.rfile.read(length) if length else b""
        if not _verify(self.headers.get("X-KiroCrew-Proxy", ""), "POST", self.path, body):
            return self._json(401, {"error": "unauthorized"})
        handler = {"/feedback": _feedback, "/chat": _chat, "/settings": _save_settings, "/force": _force}.get(_route(self.path))
        if handler is None:
            return self._json(404, {"error": "not found"})
        try:
            req = json.loads(body or b"{}")
        except ValueError:
            return self._json(400, {"error": "bad json"})
        try:
            res = handler(req if isinstance(req, dict) else {})
        except (OSError, ValueError, TypeError) as exc:
            return self._json(500, {"ok": False, "error": type(exc).__name__})
        return self._json(200 if res.get("ok") else 400, res)

    def _json(self, code, data):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


class Server(HTTPServer):
    allow_reuse_address = not sys.platform.startswith("win")


if __name__ == "__main__":
    _import_once()
    print(f"{APP_NAME} backend on 127.0.0.1:{PORT}, data {DATA_DIR}")
    Server(("127.0.0.1", PORT), Handler).serve_forever()
