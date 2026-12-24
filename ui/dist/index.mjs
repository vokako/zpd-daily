import { jsxs as o, jsx as r } from "react/jsx-runtime";
import * as K from "@kirocrew/app-sdk";
import { useAppApi as Ge, useAppInfo as Be, useChatLauncher as Ze } from "@kirocrew/app-sdk";
import { useState as k, useCallback as F, useEffect as ae, useRef as be } from "react";
import { GraduationCap as Ke, Loader2 as pe, Sparkles as ue, MessagesSquare as Fe, RefreshCw as Ae, Settings as we, Undo2 as Ye, Lightbulb as qe, Compass as Je, Footprints as Qe, FlaskConical as Ve, Telescope as $e, Target as Xe, ThumbsDown as ve, Star as Ce, Check as ze, HelpCircle as et, ExternalLink as tt, MessageCircleQuestion as rt, Layers as xe, BookMarked as nt, Save as Le, Play as at, CalendarClock as lt, History as it, ChevronDown as ot, ScrollText as st } from "lucide-react";
const dt = "/apps/zpd-daily/api/state", ct = "/apps/zpd-daily/api/feedback", fe = "/apps/zpd-daily/api/chat", pt = "zpd-daily-chat";
let Se = "zh";
function ht() {
  var a;
  let t = "";
  try {
    t = ((a = K.activeLocale) == null ? void 0 : a.call(K)) || "";
  } catch {
  }
  return !t && typeof navigator < "u" && (t = navigator.language || ""), t.toLowerCase().startsWith("zh") ? "zh" : "en";
}
const e = (t, a) => Se === "en" ? a : t, Pe = () => Se === "en" ? "en-US" : "zh-CN", ut = "ZPD Daily", gt = "/apps/zpd-daily/api/settings", ke = "/api/crons", yt = "zpd-daily/daily-refresh";
let H = "", U = "";
const Ie = () => e(`这是 ZPD Daily 的专用学习对话。以后这里的每个问题都请先读 ${H}/scripts/CHAT_GUIDE.md 并照做（APP=${H}，DATA=${U}）：按 ${U}/profile.json 里的学习画像调整解释深浅，已掌握的不再解释。读完回一句「好的」即可。`, `This is the dedicated ZPD Daily learning chat. For every question here, first read ${H}/scripts/CHAT_GUIDE.md and follow it (APP=${H}, DATA=${U}): adjust the depth to the learner profile in ${U}/profile.json and do not re-explain what is already mastered. Reply "OK" once you have read it.`), ft = 5 * 6e4, Me = "Asia/Shanghai", n = {
  text: "var(--text, #1f2328)",
  strong: "var(--text-strong, var(--text, #111))",
  muted: "var(--muted, #6b7280)",
  border: "var(--border, rgba(127,127,127,.18))",
  card: "var(--card, var(--bg-elevated, transparent))",
  accent: "var(--accent, #4f7bf7)",
  danger: "var(--danger, #e5484d)",
  warn: "var(--warn, #f5a524)",
  ok: "var(--ok, #30a46c)"
}, L = (t, a = 14) => `color-mix(in srgb, ${t} ${a}%, transparent)`, N = {
  background: n.card,
  color: n.text,
  border: `1px solid ${n.border}`,
  borderRadius: 16,
  padding: "18px 20px",
  minWidth: 0
}, u = { fontSize: 12, color: n.muted, lineHeight: 1.5 }, Re = ["#8b5cf6", "#f59e0b", "#3e93de", "#30a46c", "#ec4899", "#e5484d", "#14b8a6", "#a16207", "#7c3aed", "#0891b2"], ge = new Proxy({
  research: "#6366f1",
  classics: "#b45309",
  systems: "#0ea5e9",
  strategy: "#d97706",
  economics: "#059669",
  learning: "#db2777",
  industry: "#64748b"
}, {
  get: (t, a) => t[a] || (a ? Re[[...a].reduce((l, c) => l * 31 + c.charCodeAt(0) >>> 0, 7) % Re.length] : void 0)
}), mt = {
  read: { on: "read", off: "unread", get label() {
    return e("已读", "Read");
  }, icon: /* @__PURE__ */ r(ze, { size: 14 }), color: n.ok, get hint() {
    return e("标记已读，阅读记录会留在历史里", "Mark as read; it stays in your reading history");
  } },
  useful: { on: "useful", off: "unuseful", get label() {
    return e("有用", "Useful");
  }, icon: /* @__PURE__ */ r(Ce, { size: 14 }), color: n.warn, get hint() {
    return e("标记有用：以后多推这一类，并接着讲这个主题", "Mark as useful: more like this, and a follow-up on the topic");
  } },
  dislike: { on: "dislike", off: "undislike", get label() {
    return e("不感兴趣", "Not interested");
  }, icon: /* @__PURE__ */ r(ve, { size: 14 }), color: n.muted, get hint() {
    return e("不感兴趣：记为一次推荐失败，以后避开这一类", "Not interested: logged as a missed recommendation; similar ones are avoided");
  } }
}, bt = (t) => ({
  read: e("已标记已读", "Marked as read"),
  unread: e("已取消已读", "Marked as unread"),
  useful: e("已标记有用，以后会多推这一类", "Marked as useful; you will get more like this"),
  unuseful: e("已取消有用", "No longer marked useful"),
  dislike: e("已记为不感兴趣，以后会避开这一类", "Marked not interested; similar ones will be avoided"),
  undislike: e("已取消不感兴趣", "No longer marked not interested")
})[t];
function O(t) {
  if (!t) return "";
  const a = new Date(t);
  return isNaN(a.getTime()) ? String(t) : a.toLocaleString(Pe(), { timeZone: Me, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: !1 });
}
function je(t) {
  if (!t) return "";
  const a = /* @__PURE__ */ new Date(`${t}T12:00:00+08:00`);
  return isNaN(a.getTime()) ? t : a.toLocaleDateString(Pe(), { timeZone: Me, month: "long", day: "numeric", weekday: "short" });
}
function R({ color: t, children: a }) {
  return /* @__PURE__ */ r("span", { style: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    padding: "2px 9px",
    borderRadius: 999,
    fontSize: 11.5,
    fontWeight: 600,
    whiteSpace: "nowrap",
    color: t,
    background: L(t, 14)
  }, children: a });
}
function T({ onClick: t, active: a, color: l, title: c, children: i }) {
  const [p, m] = k(!1);
  return /* @__PURE__ */ r(
    "button",
    {
      type: "button",
      onClick: t,
      title: c,
      "aria-label": c,
      "aria-pressed": a,
      onMouseEnter: () => m(!0),
      onMouseLeave: () => m(!1),
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        height: 32,
        padding: "0 13px",
        borderRadius: 10,
        fontSize: 13,
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontWeight: a ? 650 : 500,
        border: `1px solid ${a || p ? l : n.border}`,
        background: a ? L(l, 18) : p ? L(l, 8) : "transparent",
        color: a || p ? l : n.text,
        transition: "background .15s, border-color .15s"
      },
      children: i
    }
  );
}
function re({ icon: t, label: a, color: l, children: c }) {
  return /* @__PURE__ */ o("div", { style: { display: "grid", gridTemplateColumns: "22px 1fr", gap: 8, alignItems: "start" }, children: [
    /* @__PURE__ */ r("span", { style: { width: 22, height: 22, borderRadius: 7, display: "grid", placeItems: "center", color: l, background: L(l, 14), marginTop: 1 }, children: t }),
    /* @__PURE__ */ o("div", { style: { minWidth: 0 }, children: [
      /* @__PURE__ */ r("div", { style: { ...u, fontWeight: 600, color: l }, children: a }),
      /* @__PURE__ */ r("div", { style: { fontSize: 14, lineHeight: 1.65, color: n.strong }, children: c })
    ] })
  ] });
}
function He({ it: t, labels: a, onMark: l, onAsk: c }) {
  var w;
  const i = ge[t.area] || n.accent, [p, m] = k(!1), C = t.kind === "explore", h = Array.isArray(t.points) ? t.points : [], b = !h.length, v = !!t.read_at, z = !!t.useful_at, d = [
    t.example && /* @__PURE__ */ r(re, { icon: /* @__PURE__ */ r(qe, { size: 13 }), label: e("原文里的例子", "Example from the source"), color: n.warn, children: t.example }, "ex"),
    C && t.bridge && /* @__PURE__ */ r(re, { icon: /* @__PURE__ */ r(Je, { size: 13 }), label: e("和你的工作有什么关系", "Why it matters for your work"), color: i, children: t.bridge }, "br"),
    t.known && /* @__PURE__ */ r(re, { icon: /* @__PURE__ */ r(Qe, { size: 13 }), label: e("你已经会的", "What you already know"), color: n.muted, children: t.known }, "kn"),
    b && t.next_step && /* @__PURE__ */ r(re, { icon: /* @__PURE__ */ r(ue, { size: 13 }), label: e("新的一步", "The next step"), color: i, children: t.next_step }, "ns"),
    t.try && /* @__PURE__ */ r(re, { icon: /* @__PURE__ */ r(Ve, { size: 13 }), label: e("动手试试（30 分钟内）", "Try it (under 30 min)"), color: n.ok, children: t.try }, "tr")
  ].filter(Boolean);
  return /* @__PURE__ */ o("article", { style: { ...N, display: "grid", gap: 14, borderLeft: `4px solid ${i}`, padding: "20px 24px", opacity: v && !z ? 0.92 : 1 }, children: [
    /* @__PURE__ */ o("header", { style: { display: "grid", gap: 6 }, children: [
      /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ o(R, { color: i, children: [
          C ? /* @__PURE__ */ r($e, { size: 12 }) : /* @__PURE__ */ r(Xe, { size: 12 }),
          t.area === "classics" ? e("经典", "Classic") : C ? e("探索", "Explore") : e("本职", "Core"),
          " · ",
          t.area === "classics" ? [t.discipline, t.year].filter(Boolean).join(" · ") : ((w = a[t.area]) == null ? void 0 : w.label) || t.area
        ] }),
        t.source && /* @__PURE__ */ r("span", { style: u, children: t.source }),
        /* @__PURE__ */ o("span", { style: { marginLeft: "auto", display: "flex", gap: 6 }, children: [
          t.dislike_at && /* @__PURE__ */ o(R, { color: n.muted, children: [
            /* @__PURE__ */ r(ve, { size: 11 }),
            e("不感兴趣", "Not interested")
          ] }),
          z && /* @__PURE__ */ o(R, { color: n.warn, children: [
            /* @__PURE__ */ r(Ce, { size: 11 }),
            e("有用", "Useful")
          ] }),
          v && /* @__PURE__ */ o(R, { color: n.ok, children: [
            /* @__PURE__ */ r(ze, { size: 11 }),
            e("已读", "Read"),
            " ",
            O(t.read_at)
          ] })
        ] })
      ] }),
      /* @__PURE__ */ r("h3", { style: { margin: 0, color: n.strong, fontSize: 17, fontWeight: 680, lineHeight: 1.45 }, children: t.title }),
      t.takeaway && /* @__PURE__ */ r("p", { style: { margin: 0, fontSize: 15, lineHeight: 1.6, fontWeight: 600, color: i }, children: t.takeaway })
    ] }),
    (h.length > 0 || d.length > 0) && /* @__PURE__ */ o("div", { className: h.length && d.length ? "zpd-body" : void 0, style: { display: "grid", gap: 14 }, children: [
      h.length > 0 && /* @__PURE__ */ o("div", { children: [
        /* @__PURE__ */ r("div", { style: { ...u, fontWeight: 600, marginBottom: 4 }, children: e("对你是新的", "New to you") }),
        /* @__PURE__ */ r("ul", { style: { margin: 0, paddingLeft: 18, display: "grid", gap: 6, fontSize: 14, lineHeight: 1.65, color: n.strong }, children: h.map((x, g) => /* @__PURE__ */ r("li", { children: x }, g)) }),
        t.skipped && /* @__PURE__ */ r("div", { style: { ...u, marginTop: 6 }, children: t.skipped })
      ] }),
      d.length > 0 && /* @__PURE__ */ r("div", { style: { display: "grid", gap: 12, alignContent: "start" }, children: d })
    ] }),
    p && /* @__PURE__ */ r("div", { style: { padding: "10px 12px", borderRadius: 10, background: L(n.accent, 8), fontSize: 14, lineHeight: 1.6, color: n.strong }, children: t.check }),
    /* @__PURE__ */ o("footer", { style: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", paddingTop: 12, borderTop: `1px solid ${n.border}` }, children: [
      t.id && ["read", "useful", "dislike"].map((x) => {
        const g = mt[x], S = x === "read" ? v : x === "useful" ? z : !!t.dislike_at;
        return /* @__PURE__ */ o(
          T,
          {
            color: g.color,
            title: S ? e(`取消${g.label}`, `Undo ${g.label}`) : g.hint,
            active: S,
            onClick: () => l(t.id, S ? g.off : g.on),
            children: [
              g.icon,
              g.label
            ]
          },
          x
        );
      }),
      t.check && /* @__PURE__ */ o(
        "button",
        {
          type: "button",
          onClick: () => m((x) => !x),
          "aria-expanded": p,
          style: { display: "inline-flex", alignItems: "center", gap: 6, border: 0, background: "transparent", padding: "0 4px", cursor: "pointer", color: n.accent, fontSize: 13 },
          children: [
            /* @__PURE__ */ r(et, { size: 14 }),
            p ? e("收起自测题", "Hide self-check") : e("看自测题", "Self-check")
          ]
        }
      ),
      /* @__PURE__ */ o("span", { style: { marginLeft: "auto", display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ o(
          "a",
          {
            href: t.link,
            target: "_blank",
            rel: "noreferrer",
            style: { display: "inline-flex", alignItems: "center", gap: 5, color: n.muted, fontSize: 12.5, textDecoration: "none" },
            children: [
              /* @__PURE__ */ r(tt, { size: 13 }),
              e(`原文（可选${t.read_min ? `，约 ${t.read_min} 分钟` : ""}）`, `Source (optional${t.read_min ? `, about ${t.read_min} min` : ""})`)
            ]
          }
        ),
        /* @__PURE__ */ o(
          "button",
          {
            type: "button",
            onClick: () => c(t),
            style: { display: "inline-flex", alignItems: "center", gap: 6, border: `1px solid ${n.border}`, borderRadius: 9, height: 30, padding: "0 11px", background: "transparent", cursor: "pointer", color: n.accent, fontSize: 12.5 },
            children: [
              /* @__PURE__ */ r(rt, { size: 14 }),
              e("问这张卡", "Ask about this")
            ]
          }
        )
      ] })
    ] })
  ] });
}
function xt(t) {
  return [
    e(
      `关于 ZPD Daily 卡片「${t.title}」（${t.date || ""} ${t.kind === "explore" ? "探索" : "本职"}，area: ${t.area}，topic_id: ${t.topic_id}）`,
      `About the ZPD Daily card "${t.title}" (${t.date || ""} ${t.kind === "explore" ? "explore" : "core"}, area: ${t.area}, topic_id: ${t.topic_id})`
    ),
    t.takeaway && `${e("结论", "Takeaway")}: ${t.takeaway}`,
    ...Array.isArray(t.points) ? t.points.map((l) => `- ${l}`) : [],
    t.example && `${e("例子", "Example")}: ${t.example}`,
    t.bridge && `${e("和工作的关系", "Why it matters")}: ${t.bridge}`,
    `${e("原文", "Source")}: ${t.link}`
  ].filter(Boolean).join(`
`);
}
function We(t, a) {
  return [e(`【ZPD Daily 提问】请按 ${H}/scripts/CHAT_GUIDE.md 回答，深浅按 ${U}/profile.json 的画像。`, `[ZPD Daily question] Answer per ${H}/scripts/CHAT_GUIDE.md, with depth set by the profile in ${U}/profile.json.`), a ? xt(a) : "", `${e("问题", "Question")}: ${t}`].filter(Boolean).join(`

`);
}
function kt(t, a, l, c) {
  const { openChat: i } = Ze(), p = be(a);
  ae(() => {
    a && (p.current = a);
  }, [a]);
  const m = F(async () => {
    var v;
    if (p.current) return p.current;
    const h = await t.post("/api/chat/slots", { name: pt, title: ut, agent: "kirocrew" }), b = (h == null ? void 0 : h.key) || (h == null ? void 0 : h.slot_key) || (h == null ? void 0 : h.name) || ((v = h == null ? void 0 : h.slot) == null ? void 0 : v.key) || "";
    if (!b) throw new Error(e("没有拿到会话 key", "No chat key returned"));
    return p.current = b, await t.post(fe, { slot: b }).catch(() => {
    }), b;
  }, [t]);
  return { open: F(async (h) => {
    try {
      const b = await m();
      l ? i(h ? { slotKey: b, message: We("", h), autoSend: !1 } : { slotKey: b }) : (i({ slotKey: b, message: h ? `${Ie()}

${We("", h)}` : Ie(), autoSend: !h }), await t.post(fe, { setup: b }).catch(() => {
      })), h && t.post(fe, { asked: `问这张卡：${h.title}`, status: "opened", item_id: h.id || "" }).catch(() => {
      });
    } catch (b) {
      c(`${e("打开学习对话失败", "Could not open the learning chat")}: ${String((b == null ? void 0 : b.message) || b)}`);
    }
  }, [t, m, l, i, c]) };
}
function wt({ value: t, onChange: a }) {
  const l = [
    { k: "today", label: e("今日", "Today"), icon: /* @__PURE__ */ r(ue, { size: 14 }) },
    { k: "history", label: e("历史", "History"), icon: /* @__PURE__ */ r(it, { size: 14 }) },
    { k: "profile", label: e("我的画像", "My profile"), icon: /* @__PURE__ */ r(xe, { size: 14 }) },
    { k: "settings", label: e("设置", "Settings"), icon: /* @__PURE__ */ r(we, { size: 14 }) }
  ];
  return /* @__PURE__ */ r("div", { role: "tablist", style: { display: "inline-flex", gap: 4, padding: 4, borderRadius: 12, border: `1px solid ${n.border}` }, children: l.map((c) => /* @__PURE__ */ o(
    "button",
    {
      role: "tab",
      type: "button",
      "aria-selected": t === c.k,
      onClick: () => a(c.k),
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        height: 30,
        padding: "0 14px",
        borderRadius: 9,
        border: 0,
        cursor: "pointer",
        fontSize: 13.5,
        fontWeight: t === c.k ? 650 : 500,
        background: t === c.k ? L(n.accent, 16) : "transparent",
        color: t === c.k ? n.accent : n.text
      },
      children: [
        c.icon,
        c.label
      ]
    },
    c.k
  )) });
}
const $t = () => [
  { k: "all", label: e("全部", "All") },
  { k: "useful", label: e("有用", "Useful") },
  { k: "read", label: e("已读", "Read") },
  { k: "unread", label: e("未读", "Unread") },
  { k: "dislike", label: e("不感兴趣", "Not interested") }
];
function vt({ h: t, labels: a, onMark: l, onAsk: c }) {
  var m;
  const [i, p] = k(!1);
  return /* @__PURE__ */ o("div", { style: { borderTop: `1px solid ${n.border}` }, children: [
    /* @__PURE__ */ o(
      "button",
      {
        type: "button",
        onClick: () => p((C) => !C),
        "aria-expanded": i,
        style: { display: "flex", flexWrap: "wrap", width: "100%", gap: "6px 10px", alignItems: "center", padding: "9px 2px", border: 0, background: "transparent", cursor: "pointer", color: n.text, textAlign: "left", fontSize: 13.5 },
        children: [
          /* @__PURE__ */ r("span", { style: { width: 8, height: 8, borderRadius: 99, flexShrink: 0, background: ge[t.area] || n.muted }, title: (m = a[t.area]) == null ? void 0 : m.label }),
          /* @__PURE__ */ o("span", { style: { flex: "1 1 260px", minWidth: 0 }, children: [
            /* @__PURE__ */ r("span", { style: { color: n.strong, fontWeight: 600 }, children: t.title }),
            t.takeaway && /* @__PURE__ */ r("span", { style: { ...u, display: "block" }, children: t.takeaway })
          ] }),
          /* @__PURE__ */ o("span", { style: { display: "flex", gap: 6, flexShrink: 0, alignItems: "center", marginLeft: "auto" }, children: [
            t.dislike_at && /* @__PURE__ */ o(R, { color: n.muted, children: [
              /* @__PURE__ */ r(ve, { size: 11 }),
              e("不感兴趣", "Not interested")
            ] }),
            t.useful_at && /* @__PURE__ */ o(R, { color: n.warn, children: [
              /* @__PURE__ */ r(Ce, { size: 11 }),
              e("有用", "Useful")
            ] }),
            t.read_at ? /* @__PURE__ */ o(R, { color: n.ok, children: [
              /* @__PURE__ */ r(ze, { size: 11 }),
              e("已读", "Read"),
              " ",
              O(t.read_at)
            ] }) : /* @__PURE__ */ r("span", { style: u, children: e("未读", "Unread") }),
            /* @__PURE__ */ r(ot, { size: 15, color: n.muted, style: { transform: i ? "rotate(180deg)" : void 0, transition: "transform .15s" } })
          ] })
        ]
      }
    ),
    i && /* @__PURE__ */ r("div", { style: { padding: "4px 0 14px" }, children: /* @__PURE__ */ r(He, { it: t, labels: a, onMark: l, onAsk: c }) })
  ] });
}
function Ct({ items: t, labels: a, onMark: l, onAsk: c }) {
  const [i, p] = k("all");
  if (!t.length) return /* @__PURE__ */ r("p", { style: u, children: e("还没有历史记录。", "No history yet.") });
  const m = (d) => i === "all" || (i === "useful" ? !!d.useful_at : i === "read" ? !!d.read_at : i === "dislike" ? !!d.dislike_at : !d.read_at), C = t.filter(m), h = {};
  C.forEach((d) => {
    (h[d.date] = h[d.date] || []).push(d);
  });
  const b = t.filter((d) => d.read_at).length, v = t.filter((d) => d.useful_at).length, z = t.filter((d) => d.dislike_at).length;
  return /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }, children: [
      $t().map((d) => /* @__PURE__ */ r(T, { color: n.accent, title: d.label, active: i === d.k, onClick: () => p(d.k), children: d.label }, d.k)),
      /* @__PURE__ */ r("span", { style: { ...u, marginLeft: "auto" }, children: e(`共 ${t.length} 张，已读 ${b}，有用 ${v}，不感兴趣 ${z}。点一行展开整张卡片。`, `${t.length} cards, ${b} read, ${v} useful, ${z} not interested. Click a row to open the full card.`) })
    ] }),
    !C.length && /* @__PURE__ */ r("p", { style: u, children: e("没有符合的卡片。", "No matching cards.") }),
    Object.entries(h).map(([d, w]) => /* @__PURE__ */ o("section", { style: N, children: [
      /* @__PURE__ */ o("h3", { style: { margin: "0 0 6px", fontSize: 14.5, color: n.strong }, children: [
        je(d),
        /* @__PURE__ */ r("span", { style: { ...u, marginLeft: 8, fontWeight: 400 }, children: e(`${w.length} 张`, `${w.length} cards`) })
      ] }),
      w.map((x) => /* @__PURE__ */ r(vt, { h: x, labels: a, onMark: l, onAsk: c }, x.id))
    ] }, d))
  ] });
}
function me({ title: t, hint: a, color: l, items: c, labels: i }) {
  return /* @__PURE__ */ o("section", { style: { ...N, borderTop: `3px solid ${l}` }, children: [
    /* @__PURE__ */ o("header", { style: { display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }, children: [
      /* @__PURE__ */ r("h3", { style: { margin: 0, fontSize: 15.5, color: n.strong }, children: t }),
      /* @__PURE__ */ r("span", { style: { ...u, marginLeft: "auto" }, children: e(`${c.length} 项`, `${c.length} items`) })
    ] }),
    /* @__PURE__ */ r("p", { style: { ...u, margin: "0 0 8px" }, children: a }),
    c.map((p) => {
      var m;
      return /* @__PURE__ */ o("details", { style: { padding: "7px 0", borderTop: `1px solid ${n.border}` }, children: [
        /* @__PURE__ */ o("summary", { style: { cursor: "pointer", fontSize: 13.5, lineHeight: 1.55, color: n.text, listStyle: "none" }, children: [
          p.area && /* @__PURE__ */ r("span", { style: { display: "inline-block", width: 8, height: 8, borderRadius: 99, marginRight: 8, background: ge[p.area] || n.muted }, title: (m = i[p.area]) == null ? void 0 : m.label }),
          p.topic,
          p.progress ? /* @__PURE__ */ r("span", { style: { ...u, marginLeft: 6 }, children: e(`已读 ${p.progress} 次`, `read ${p.progress}×`) }) : null
        ] }),
        /* @__PURE__ */ r("ul", { style: { ...u, margin: "6px 0 0", paddingLeft: 18 }, children: (p.evidence || []).map((C, h) => /* @__PURE__ */ r("li", { children: C }, h)) })
      ] }, p.id);
    })
  ] });
}
const ne = [
  { n: 0, get label() {
    return e("完全利用", "Pure exploit");
  }, explore: 0, fresh: 0 },
  { n: 1, get label() {
    return e("以利用为主", "Mostly exploit");
  }, explore: 1 / 3, fresh: 0 },
  { n: 2, get label() {
    return e("利用多于探索", "Lean exploit");
  }, explore: 1 / 3, fresh: 1 / 3 },
  { n: 3, get label() {
    return e("探索多于利用", "Lean explore");
  }, explore: 2 / 3, fresh: 2 / 3 },
  { n: 4, get label() {
    return e("以探索为主", "Mostly explore");
  }, explore: 2 / 3, fresh: 1 },
  { n: 5, get label() {
    return e("完全探索", "Pure explore");
  }, explore: 1, fresh: 1 }
], Ee = (t, a) => Math.floor(t * a + 0.5);
function De(t, a) {
  const l = ne[t], c = Ee(l.explore, a), i = a - c, p = Ee(l.fresh, a);
  return e(
    `每批 ${a} 张：本职 ${i} 张、探索 ${c} 张${p ? `，至少 ${p} 张是画像里没有的新主题` : "，接着讲你正在学和标了「有用」的主题"}`,
    `${a} per batch: ${i} core, ${c} explore${p ? `, at least ${p} on topics new to your profile` : ", continuing what you are learning and marked useful"}`
  );
}
const he = [
  ["mon", "一", "Mo"],
  ["tue", "二", "Tu"],
  ["wed", "三", "We"],
  ["thu", "四", "Th"],
  ["fri", "五", "Fr"],
  ["sat", "六", "Sa"],
  ["sun", "日", "Su"]
], zt = { mon: "MON", tue: "TUE", wed: "WED", thu: "THU", fri: "FRI", sat: "SAT", sun: "SUN" };
function St(t, a) {
  const [l, c] = a.split(":").map((p) => parseInt(p, 10)), i = t.length === 7 ? "*" : he.filter(([p]) => t.includes(p)).map(([p]) => zt[p]).join(",");
  return `${c} ${l} * * ${i}`;
}
function Ne() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
}
const j = {
  width: "100%",
  boxSizing: "border-box",
  borderRadius: 10,
  border: `1px solid ${n.border}`,
  padding: "8px 10px",
  fontSize: 13.5,
  lineHeight: 1.5,
  background: "transparent",
  color: n.text,
  fontFamily: "inherit"
};
function _t(t) {
  const [a, l] = k(null), [c, i] = k(""), p = F(async () => {
    try {
      const d = await t.get(ke), w = (d == null ? void 0 : d.jobs) || [];
      l(w.find((x) => x.name === yt) || w.find((x) => x.app === "zpd-daily") || null), i("");
    } catch (d) {
      i(String((d == null ? void 0 : d.message) || d));
    }
  }, [t]);
  ae(() => {
    p();
  }, [p]);
  const [m, C] = k(!1), h = m || !!(a != null && a.is_running), b = be(null), v = be(!1);
  ae(() => {
    var w;
    if (h ? v.current = !0 : v.current && (v.current = !1, (w = b.current) == null || w.call(b)), !h) return;
    const d = setInterval(p, 1e4);
    return () => clearInterval(d);
  }, [h, p]);
  const z = F(async (d) => {
    if (!a) throw new Error(c || e("没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。", "This app's scheduled job was not found. Approve the new permissions on the app's detail page, then try again."));
    C(!0);
    try {
      await t.post(`${ke}/${encodeURIComponent(a.id)}/run`, {}), b.current = d || null, setTimeout(async () => {
        await p(), C(!1);
      }, 4e3);
    } catch (w) {
      throw C(!1), w;
    }
  }, [t, a, c, p]);
  return { job: a, err: c, reload: p, running: h, run: z };
}
function Z({ icon: t, title: a, hint: l, children: c }) {
  return /* @__PURE__ */ o("section", { style: { ...N, display: "grid", gap: 12 }, children: [
    /* @__PURE__ */ o("header", { style: { display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ r("span", { style: { alignSelf: "center", display: "grid", color: n.accent }, children: t }),
      /* @__PURE__ */ r("h3", { style: { margin: 0, fontSize: 15.5, color: n.strong }, children: a }),
      l && /* @__PURE__ */ r("span", { style: u, children: l })
    ] }),
    c
  ] });
}
function Tt({ api: t, cron: a, settings: l, onSaved: c, notify: i }) {
  var Te;
  const p = (l == null ? void 0 : l.schedule) || {}, [m, C] = k((l == null ? void 0 : l.explore_level) ?? 3), [h, b] = k((l == null ? void 0 : l.cards) ?? 3), [v, z] = k((l == null ? void 0 : l.language) || "auto"), [d, w] = k((l == null ? void 0 : l.classic) ?? 1), [x, g] = k(p.days || he.map(([s]) => s)), [S, G] = k(p.time || "07:00"), [Y, q] = k((l == null ? void 0 : l.name) || ""), [P, le] = k((l == null ? void 0 : l.role) || ""), [J, ie] = k((l == null ? void 0 : l.curious) || ""), [Q, oe] = k((l == null ? void 0 : l.style) || ""), [V, se] = k((l == null ? void 0 : l.notes_dir) || ""), [X, de] = k(((l == null ? void 0 : l.search_terms) || []).join("，")), [ee, ce] = k(((l == null ? void 0 : l.areas) || []).map((s) => `${s.label}：${(s.keywords || []).join("，")}`).join(`
`)), [W, B] = k(""), te = (s) => s.split(/[,，、;；]/).map((f) => f.trim()).filter(Boolean), E = async (s, f) => {
    B(s);
    try {
      const _ = await t.post(gt, f);
      if (_ && _.ok === !1) throw new Error(_.error || e("保存失败", "Save failed"));
      return c(), !0;
    } catch (_) {
      return i(`${e("保存失败", "Save failed")}: ${String((_ == null ? void 0 : _.message) || _)}`), !1;
    } finally {
      B("");
    }
  }, y = async (s) => {
    C(s), await E("level", { explore_level: s }) && i(e(`探索档位改为 ${s}：${ne[s].label}。下一次推荐开始生效。`, `Exploration set to ${s}: ${ne[s].label}. Applies from the next batch.`));
  }, I = async (s) => {
    w(s), await E("classic", { classic: s }) && i(e(`每批至少 ${s} 张经典理论。下一批开始生效。`, `At least ${s} classic theory card(s) per batch from the next batch.`));
  }, M = async (s) => {
    z(s), await E("lang", { language: s });
  }, A = async (s) => {
    b(s), await E("cards", { cards: s }) && i(e(`每批改为 ${s} 张。下一批开始生效。`, `${s} cards per batch from the next batch.`));
  }, $ = async () => {
    if (!x.length) {
      i(e("至少选一天", "Pick at least one day"));
      return;
    }
    B("schedule");
    const s = Ne();
    try {
      if (!a.job) throw new Error(e("没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。", "This app's scheduled job was not found. Approve the new permissions on the app's detail page, then try again."));
      await t.patch(`${ke}/${encodeURIComponent(a.job.id)}`, { cron: St(x, S), timezone: s }), await E("schedule", { schedule: { days: x, time: S, timezone: s, job_id: a.job.id } }), await a.reload(), i(e("定时已更新", "Schedule updated"));
    } catch (f) {
      i(`${e("定时更新失败", "Schedule update failed")}: ${String((f == null ? void 0 : f.message) || f)}`);
    } finally {
      B("");
    }
  }, Ue = async () => {
    try {
      await a.run(c), i(e("已开始生成，完成后新卡片会出现在「今日」", "Generating. New cards will appear in Today when done."));
    } catch (s) {
      i(`${e("启动失败", "Could not start")}: ${String((s == null ? void 0 : s.message) || s)}`);
    }
  }, Oe = async () => {
    const s = ee.split(`
`).map((f) => f.trim()).filter(Boolean).map((f, _) => {
      const [D, ye = ""] = f.split(/[:：]/);
      return { key: (D.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `area${_ + 1}`).slice(0, 24), label: D.trim(), keywords: te(ye) };
    });
    await E("profile", { name: Y, role: P, curious: J, style: Q, notes_dir: V, search_terms: te(X), areas: s }) && i(e("已保存。画像会在下一次定时运行时按这些信息更新。", "Saved. Your profile will be updated from this on the next run."));
  }, _e = (Te = a.job) != null && Te.next_run_ts ? O(new Date(a.job.next_run_ts * 1e3).toISOString()) : "";
  return /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ o(Z, { icon: /* @__PURE__ */ r($e, { size: 16 }), title: e("探索与利用", "Explore vs. exploit"), hint: e("像强化学习一样：利用是接着讲你在学的，探索是带你去没去过的地方。", "As in reinforcement learning: exploit builds on what you are learning; explore takes you somewhere new."), children: [
      /* @__PURE__ */ r("div", { style: { display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 8 }, role: "radiogroup", "aria-label": e("探索档位", "Exploration level"), children: ne.map((s) => {
        const f = s.n === m;
        return /* @__PURE__ */ o(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": f,
            onClick: () => y(s.n),
            disabled: !!W,
            style: {
              display: "grid",
              gap: 4,
              padding: "10px 8px",
              borderRadius: 12,
              cursor: "pointer",
              textAlign: "center",
              border: `1px solid ${f ? n.accent : n.border}`,
              background: f ? L(n.accent, 16) : "transparent",
              color: f ? n.accent : n.text
            },
            children: [
              /* @__PURE__ */ r("span", { style: { fontSize: 20, fontWeight: 750 }, children: s.n }),
              /* @__PURE__ */ r("span", { style: { fontSize: 12, fontWeight: 600 }, children: s.label })
            ]
          },
          s.n
        );
      }) }),
      /* @__PURE__ */ o("div", { style: { display: "flex", justifyContent: "space-between", ...u }, children: [
        /* @__PURE__ */ r("span", { children: e("← 利用（exploitation）", "← Exploitation") }),
        /* @__PURE__ */ r("span", { children: e("探索（exploration）→", "Exploration →") })
      ] }),
      /* @__PURE__ */ r("p", { style: { margin: 0, fontSize: 14, color: n.strong }, children: e(`当前 ${m} 档：${De(m, h)}。默认 3 档。`, `Level ${m}: ${De(m, h)}. Default is 3.`) })
    ] }),
    /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", alignItems: "stretch" }, children: [
      /* @__PURE__ */ o(Z, { icon: /* @__PURE__ */ r(xe, { size: 16 }), title: e("每批几张", "Cards per batch"), hint: e("定时推送和「再来一批」都按这个数生成。默认 3 张。", "Used by scheduled runs and More. Default is 3."), children: [
        /* @__PURE__ */ r("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, role: "radiogroup", "aria-label": e("每批条数", "Cards per batch"), children: [1, 2, 3, 4, 5, 6, 7, 8].map((s) => {
          const f = s === h;
          return /* @__PURE__ */ r(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": f,
              onClick: () => A(s),
              disabled: !!W,
              style: {
                width: 44,
                height: 36,
                borderRadius: 10,
                cursor: "pointer",
                fontSize: 14.5,
                fontWeight: f ? 700 : 500,
                border: `1px solid ${f ? n.accent : n.border}`,
                background: f ? L(n.accent, 16) : "transparent",
                color: f ? n.accent : n.text
              },
              children: s
            },
            s
          );
        }) }),
        /* @__PURE__ */ r("p", { style: { ...u, margin: 0 }, children: e("张数越多，每次生成越久。一批 5 张以上通常要 10 分钟以上。", "More cards take longer. 5 or more usually take over 10 minutes.") })
      ] }),
      /* @__PURE__ */ r(Z, { icon: /* @__PURE__ */ r(nt, { size: 16 }), title: e("经典理论", "Classic theories"), hint: e("每批至少几张其他学科的经典理论，算在探索卡片里。默认 1 张。", "Classic theories from other fields per batch; they count as exploration cards. Default is 1."), children: /* @__PURE__ */ r("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, role: "radiogroup", "aria-label": e("经典理论", "Classic theories"), children: [0, 1, 2, 3].map((s) => {
        const f = s === d;
        return /* @__PURE__ */ r(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": f,
            onClick: () => I(s),
            disabled: !!W,
            style: {
              width: 44,
              height: 36,
              borderRadius: 10,
              cursor: "pointer",
              fontSize: 14.5,
              fontWeight: f ? 700 : 500,
              border: `1px solid ${f ? n.accent : n.border}`,
              background: f ? L(n.accent, 16) : "transparent",
              color: f ? n.accent : n.text
            },
            children: s
          },
          s
        );
      }) }) })
    ] }),
    /* @__PURE__ */ o(Z, { icon: /* @__PURE__ */ r(lt, { size: 16 }), title: e("什么时候推送", "When to deliver"), hint: _e ? `${e("下次运行", "Next run")}: ${_e}` : a.job ? "" : a.err ? `${e("读不到定时任务", "Cannot read the scheduled job")}: ${a.err}` : e("正在读取定时任务…", "Reading the scheduled job…"), children: [
      /* @__PURE__ */ o("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }, children: [
        /* @__PURE__ */ r("span", { style: { ...u, marginRight: 4 }, children: e("每周", "Every") }),
        he.map(([s, f, _]) => {
          const D = x.includes(s);
          return /* @__PURE__ */ r(
            "button",
            {
              type: "button",
              "aria-pressed": D,
              onClick: () => g(D ? x.filter((ye) => ye !== s) : [...x, s]),
              style: {
                width: 36,
                height: 32,
                borderRadius: 9,
                cursor: "pointer",
                fontSize: 13.5,
                fontWeight: D ? 650 : 500,
                border: `1px solid ${D ? n.accent : n.border}`,
                background: D ? L(n.accent, 16) : "transparent",
                color: D ? n.accent : n.text
              },
              children: e(f, _)
            },
            s
          );
        }),
        /* @__PURE__ */ r(T, { color: n.muted, title: e("每天", "Daily"), onClick: () => g(he.map(([s]) => s)), children: e("每天", "Daily") }),
        /* @__PURE__ */ r(T, { color: n.muted, title: e("工作日", "Weekdays"), onClick: () => g(["mon", "tue", "wed", "thu", "fri"]), children: e("工作日", "Weekdays") }),
        /* @__PURE__ */ r(
          "input",
          {
            type: "time",
            value: S,
            onChange: (s) => G(s.target.value),
            "aria-label": e("时间", "Time"),
            style: { ...j, width: 120, marginLeft: 8 }
          }
        ),
        /* @__PURE__ */ r("span", { style: u, children: Ne() })
      ] }),
      /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ o(T, { color: n.accent, title: e("保存定时", "Save schedule"), onClick: $, active: W === "schedule", children: [
          /* @__PURE__ */ r(Le, { size: 14 }),
          e("保存定时", "Save schedule")
        ] }),
        /* @__PURE__ */ o(T, { color: n.ok, title: e("现在就生成一次", "Generate now"), onClick: Ue, active: a.running, children: [
          a.running ? /* @__PURE__ */ r(pe, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ r(at, { size: 14 }),
          a.running ? e("正在生成…", "Generating…") : e("现在生成一次", "Generate now")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ o(Z, { icon: /* @__PURE__ */ r(xe, { size: 16 }), title: e("关于你", "About you"), hint: e(
      `都可以不填：定时 agent 每次运行都会按 Kiro Crew 的 memory、过往对话、你的阅读记录和学习对话自动更新这里，改动记在「我的画像」的更新记录里。${l != null && l.agent_edited_at ? `上次由 agent 更新：${O(l.agent_edited_at)}。` : ""}你手动改过的字段，agent 14 天内不动。`,
      `All optional: on every run the agent updates this from your Kiro Crew memory, past chats, reading history and the learning chat; each change is logged under My profile.${l != null && l.agent_edited_at ? ` Last updated by the agent: ${O(l.agent_edited_at)}.` : ""} Fields you edit by hand are left alone for 14 days.`
    ), children: [
      /* @__PURE__ */ o("div", { style: { display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }, children: [
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
          e("称呼", "Name"),
          /* @__PURE__ */ r("input", { style: j, value: Y, onChange: (s) => q(s.target.value), placeholder: e("例如：小林", "e.g. Alex") })
        ] }),
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
          e("你的笔记或周报目录（可选，本机路径）", "Notes or weekly-report folder (optional, local path)"),
          /* @__PURE__ */ r("input", { style: j, value: V, onChange: (s) => se(s.target.value), placeholder: e("例如：~/notes/weekly", "e.g. ~/notes/weekly") })
        ] })
      ] }),
      /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
        e("你的工作（一两句）", "Your work (a sentence or two)"),
        /* @__PURE__ */ r("textarea", { style: j, rows: 2, value: P, onChange: (s) => le(s.target.value), placeholder: e("例如：后端工程师，负责支付系统，最近在做服务拆分", "e.g. Backend engineer on a payments system, splitting it into services") })
      ] }),
      /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
        e("表达偏好（卡片和学习对话都按这个写；留空时 agent 按你平时的说法总结）", "Writing style (cards and the chat follow it; left empty, the agent infers it from how you write)"),
        /* @__PURE__ */ r("input", { style: j, value: Q, onChange: (s) => oe(s.target.value), placeholder: e("例如：中文，技术词保留英文，句子短", "e.g. English, plain words, short sentences") })
      ] }),
      /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
        e("本职领域（一行一个，格式「名称：关键词，关键词」）", 'Work areas (one per line, "Name: keyword, keyword")'),
        /* @__PURE__ */ r("textarea", { style: j, rows: 4, value: ee, onChange: (s) => ce(s.target.value), placeholder: e(`支付系统：payment，清结算，对账
微服务：service mesh，gRPC，拆分`, `Payments: payment, settlement, reconciliation
Microservices: service mesh, gRPC`) })
      ] }),
      /* @__PURE__ */ o("div", { style: { display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }, children: [
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
          e("想去的方向", "Where you want to go"),
          /* @__PURE__ */ r("input", { style: j, value: J, onChange: (s) => ie(s.target.value), placeholder: e("例如：认知科学、组织设计、经济学", "e.g. cognitive science, org design, economics") })
        ] }),
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
          e("新闻搜索词（逗号分隔）", "News search terms (comma-separated)"),
          /* @__PURE__ */ r("input", { style: j, value: X, onChange: (s) => de(s.target.value), placeholder: e("例如：OpenAI，Kubernetes", "e.g. OpenAI, Kubernetes") })
        ] })
      ] }),
      /* @__PURE__ */ r("div", { children: /* @__PURE__ */ o(T, { color: n.accent, title: e("保存", "Save"), onClick: Oe, active: W === "profile", children: [
        /* @__PURE__ */ r(Le, { size: 14 }),
        e("保存", "Save")
      ] }) })
    ] }),
    /* @__PURE__ */ r(Z, { icon: /* @__PURE__ */ r(we, { size: 16 }), title: e("语言", "Language"), hint: e("界面语言。「自动」跟随 Kiro Crew 的界面语言。卡片和学习对话的语言按「关于你」里的表达偏好。", "App language. Auto follows the Kiro Crew UI language. Cards and the chat follow the writing style under About you."), children: /* @__PURE__ */ r("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, role: "radiogroup", "aria-label": e("语言", "Language"), children: [["auto", e("自动", "Auto")], ["zh", "中文"], ["en", "English"]].map(([s, f]) => {
      const _ = s === v;
      return /* @__PURE__ */ r(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": _,
          onClick: () => M(s),
          disabled: !!W,
          style: {
            height: 34,
            padding: "0 14px",
            borderRadius: 10,
            cursor: "pointer",
            fontSize: 13.5,
            fontWeight: _ ? 650 : 500,
            border: `1px solid ${_ ? n.accent : n.border}`,
            background: _ ? L(n.accent, 16) : "transparent",
            color: _ ? n.accent : n.text
          },
          children: f
        },
        s
      );
    }) }) })
  ] });
}
function At({ log: t }) {
  return /* @__PURE__ */ o("section", { style: N, children: [
    /* @__PURE__ */ o("header", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }, children: [
      /* @__PURE__ */ r(st, { size: 15, color: n.accent }),
      /* @__PURE__ */ r("h3", { style: { margin: 0, fontSize: 15.5, color: n.strong }, children: e("画像更新记录", "Profile updates") }),
      /* @__PURE__ */ r("span", { style: { ...u, marginLeft: "auto" }, children: e("每次定时运行时，agent 按 Kiro Crew 历史、阅读记录和学习对话更新", "Updated by the agent on each run, from your Kiro Crew history, reading and the chat") })
    ] }),
    !t.length && /* @__PURE__ */ r("p", { style: { ...u, margin: 0 }, children: e("还没有更新记录。下一次运行会写下第一条。", "No updates yet. The next run will write the first one.") }),
    t.map((a, l) => /* @__PURE__ */ o("details", { open: l === 0, style: { padding: "8px 0", borderTop: `1px solid ${n.border}` }, children: [
      /* @__PURE__ */ o("summary", { style: { cursor: "pointer", fontSize: 13.5, lineHeight: 1.55, color: n.text, listStyle: "none" }, children: [
        /* @__PURE__ */ r("span", { style: { ...u, marginRight: 8 }, children: O(a.at) }),
        a.summary,
        /* @__PURE__ */ r("span", { style: { ...u, marginLeft: 6 }, children: e(`${(a.changes || []).length} 处变化`, `${(a.changes || []).length} changes`) })
      ] }),
      (a.changes || []).length > 0 && /* @__PURE__ */ r("ul", { style: { ...u, margin: "6px 0 0", paddingLeft: 18 }, children: a.changes.map((c, i) => /* @__PURE__ */ r("li", { children: c }, i)) })
    ] }, l))
  ] });
}
function Lt({ p: t, log: a, level: l }) {
  var i;
  if (!t) return /* @__PURE__ */ r("p", { style: u, children: e("画像还没有生成。点「再来一批」，agent 会从 Kiro Crew 的历史自动建立。", "No profile yet. Press More and the agent builds it from your Kiro Crew history.") });
  const c = t.areas || {};
  return /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ o("div", { style: { ...N, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }, children: [
      /* @__PURE__ */ r("span", { style: { ...u, marginRight: 4 }, children: e("探索档位", "Exploration") }),
      /* @__PURE__ */ o(R, { color: n.accent, children: [
        /* @__PURE__ */ r($e, { size: 12 }),
        l,
        " / 5 · ",
        (i = ne[l]) == null ? void 0 : i.label
      ] }),
      /* @__PURE__ */ r("span", { style: { ...u, marginRight: 12 }, children: e("（在「设置」里调）", "(change it in Settings)") }),
      /* @__PURE__ */ r("span", { style: { ...u, marginRight: 4 }, children: e("领域", "Areas") }),
      Object.entries(c).map(([p, m]) => /* @__PURE__ */ o(R, { color: ge[p] || n.muted, children: [
        m.explore ? e("探索 · ", "Explore · ") : "",
        m.label
      ] }, p))
    ] }),
    /* @__PURE__ */ r(At, { log: a }),
    /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14, alignItems: "start", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }, children: [
      /* @__PURE__ */ r(me, { title: e("已掌握", "Mastered"), hint: e("做得好的事。卡片从这里搭桥，不再推。", "What you do well. Cards build from here and do not repeat it."), color: n.ok, items: t.mastered || [], labels: c }),
      /* @__PURE__ */ r(me, { title: e("正在学", "Learning"), hint: e("最近在问、刚开始做的事。利用卡片主要从这里出。", "What you are asking about or starting. Exploit cards come from here."), color: n.accent, items: t.learning || [], labels: c }),
      /* @__PURE__ */ r(me, { title: e("太远", "Too far"), hint: e("眼下用不上，暂时不推。", "Not useful yet; skipped for now."), color: n.muted, items: t.far || [], labels: c })
    ] })
  ] });
}
function Nt() {
  var oe, V, se, X, de, ee, ce, W, B, te, E;
  const t = Ge(), a = Be();
  try {
    (oe = K.useLanguageGeneration) == null || oe.call(K);
  } catch {
  }
  const [l, c] = k("today"), [i, p] = k(null), [m, C] = k(""), [h, b] = k(!1), [v, z] = k(null), d = _t(t), w = F(async () => {
    var y, I, M, A;
    b(!0);
    try {
      const $ = await t.get(dt);
      H = ((y = $ == null ? void 0 : $.paths) == null ? void 0 : y.app_root) || H, Se = ((I = $ == null ? void 0 : $.settings) == null ? void 0 : I.language) === "zh" || ((M = $ == null ? void 0 : $.settings) == null ? void 0 : M.language) === "en" ? $.settings.language : ht(), U = ((A = $ == null ? void 0 : $.paths) == null ? void 0 : A.data_dir) || U, p($), C("");
    } catch ($) {
      C(String(($ == null ? void 0 : $.message) || $));
    } finally {
      b(!1);
    }
  }, [t]), x = F(async (y, I, M) => {
    try {
      const A = await t.post(ct, { item_id: y, kind: I });
      if (A && A.ok === !1) throw new Error(A.error || e("记录失败", "Could not save"));
      const $ = { read: "unread", unread: "read", useful: "unuseful", unuseful: "useful", dislike: "undislike", undislike: "dislike" };
      z({ msg: bt(I) || e("已记录", "Saved"), undo: M === void 0 ? () => x(y, $[I], "") : void 0 });
    } catch (A) {
      z({ msg: `${e("记录失败", "Could not save")}: ${String((A == null ? void 0 : A.message) || A)}` });
    }
    w();
  }, [t, w]);
  ae(() => {
    if (w(), (a == null ? void 0 : a.active) === !1) return;
    const y = setInterval(w, ft);
    return () => clearInterval(y);
  }, [w, a == null ? void 0 : a.active]), ae(() => {
    if (!v) return;
    const y = setTimeout(() => z(null), 6e3);
    return () => clearTimeout(y);
  }, [v]);
  const g = (i == null ? void 0 : i.today) || null, S = (g == null ? void 0 : g.items) || [], G = (i == null ? void 0 : i.profile) || null, Y = (G == null ? void 0 : G.areas) || {}, q = async () => {
    try {
      await d.run(() => {
        w(), z({ msg: e("新的一批到了", "New cards are here") });
      }), z({ msg: e("正在生成新的一批，通常要几分钟。完成后会自动显示。", "Generating a new batch. This usually takes a few minutes; it shows up when done.") });
    } catch (y) {
      z({ msg: `${e("启动失败", "Could not start")}: ${String((y == null ? void 0 : y.message) || y)}` });
    }
  }, P = S.filter((y) => y.read_at).length, le = S.filter((y) => y.useful_at).length, J = S.filter((y) => y.kind === "explore").length, ie = kt(t, ((V = i == null ? void 0 : i.chat) == null ? void 0 : V.slot) || "", !!((se = i == null ? void 0 : i.chat) != null && se.setup), (y) => z({ msg: y })), Q = (y) => ie.open({ ...y, date: y.date || (g == null ? void 0 : g.date) });
  return /* @__PURE__ */ o("div", { style: { height: "100%", display: "flex", minHeight: 0, color: n.text }, children: [
    /* @__PURE__ */ r("div", { style: { flex: 1, minWidth: 0, overflowY: "auto" }, children: /* @__PURE__ */ o("div", { className: "zpd-page", style: { display: "grid", gap: 16, alignContent: "start", padding: "22px 26px 40px", maxWidth: 1400, margin: "0 auto" }, children: [
      /* @__PURE__ */ o("div", { style: { ...N, padding: "22px 24px", background: `linear-gradient(135deg, ${L("#30a46c", 12)}, ${L("#4f7bf7", 12)})` }, children: [
        /* @__PURE__ */ o("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ r(Ke, { size: 20, color: "#30a46c" }),
          /* @__PURE__ */ r("h1", { style: { margin: 0, fontSize: 20, fontWeight: 700, color: n.strong }, children: "ZPD Daily" }),
          /* @__PURE__ */ o("span", { style: u, children: [
            g ? `${je(g.date)}${g.batch > 1 ? e(` 第 ${g.batch} 批`, ` batch ${g.batch}`) : ""} · ${e("更新于", "updated")} ${O(g.generated_at)}` : "",
            (X = d.job) != null && X.next_run_ts ? `${g ? " · " : ""}${e("下次定时", "next run")} ${O(new Date(d.job.next_run_ts * 1e3).toISOString())}` : ""
          ] }),
          /* @__PURE__ */ o("span", { style: { marginLeft: "auto", display: "flex", gap: 8 }, children: [
            /* @__PURE__ */ o(T, { onClick: q, color: n.ok, title: e("再生成一批新卡片", "Generate a new batch"), active: d.running, children: [
              d.running ? /* @__PURE__ */ r(pe, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ r(ue, { size: 14 }),
              d.running ? e("生成中…", "Generating…") : e("再来一批", "More")
            ] }),
            /* @__PURE__ */ o(T, { onClick: () => ie.open(null), color: n.accent, title: e("打开 ZPD 学习对话", "Open the ZPD learning chat"), children: [
              /* @__PURE__ */ r(Fe, { size: 14 }),
              e("提问", "Ask")
            ] }),
            /* @__PURE__ */ o(T, { onClick: w, color: n.accent, title: e("重新读取", "Reload"), children: [
              /* @__PURE__ */ r(Ae, { size: 14, style: { animation: h ? "spin 1s linear infinite" : void 0 } }),
              e("重新读取", "Reload")
            ] })
          ] })
        ] }),
        /* @__PURE__ */ o("p", { style: { margin: "10px 0 0", fontSize: 14.5, lineHeight: 1.7, color: n.strong }, children: [
          e(
            `每批 ${((de = i == null ? void 0 : i.settings) == null ? void 0 : de.cards) ?? 3} 张卡片，直接写出原文里对你是新的部分，不用打开原文也能读完。读完点「已读」，觉得有用点「有用」，以后会多推这一类；看完还想要，点「再来一批」。`,
            `${((ee = i == null ? void 0 : i.settings) == null ? void 0 : ee.cards) ?? 3} cards per batch, each telling you what in the source is new to you, so you do not need to open it. Mark Read when done and Useful for more like it; want more now, press More.`
          ),
          S.length > 0 && e(` 今天 ${S.length} 张（探索 ${J} 张），已读 ${P} 张，有用 ${le} 张。`, ` Today: ${S.length} cards (${J} explore), ${P} read, ${le} useful.`)
        ] }),
        (g == null ? void 0 : g.note) && /* @__PURE__ */ r("p", { style: { ...u, margin: "6px 0 0" }, children: g.note })
      ] }),
      /* @__PURE__ */ o("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ r(wt, { value: l, onChange: c }),
        m && /* @__PURE__ */ o(R, { color: n.danger, children: [
          e("读取失败", "Load failed"),
          ": ",
          m
        ] })
      ] }),
      l === "today" && (S.length ? /* @__PURE__ */ o("div", { style: { display: "grid", gap: 16 }, children: [
        S.map((y) => /* @__PURE__ */ r(He, { it: y, labels: Y, onAsk: Q, onMark: (I, M) => x(I, M) }, y.id)),
        /* @__PURE__ */ o("div", { style: { ...N, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", justifyContent: "center", textAlign: "center", padding: "22px 24px", borderStyle: "dashed" }, children: [
          /* @__PURE__ */ o("span", { style: { fontSize: 14, color: n.strong }, children: [
            P >= S.length ? e("这一批都读完了。", "All read in this batch.") : e(`这一批还有 ${S.length - P} 张没读。`, `${S.length - P} left to read in this batch.`),
            (g == null ? void 0 : g.batch) > 1 ? e(` 今天第 ${g.batch} 批。`, ` Batch ${g.batch} today.`) : ""
          ] }),
          /* @__PURE__ */ o(T, { color: n.accent, title: e("按当前画像、探索档位和每批条数再生成一批", "Generate another batch with your current profile and settings"), onClick: q, active: d.running, children: [
            d.running ? /* @__PURE__ */ r(pe, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ r(Ae, { size: 14 }),
            d.running ? e("正在生成新的一批…", "Generating a new batch…") : e("再来一批", "More")
          ] }),
          /* @__PURE__ */ r("span", { style: u, children: e(`当前探索档位 ${((ce = i == null ? void 0 : i.settings) == null ? void 0 : ce.explore_level) ?? 3}/5，每批 ${((W = i == null ? void 0 : i.settings) == null ? void 0 : W.cards) ?? 3} 张，前面几批会留在「历史」里。`, `Exploration ${((B = i == null ? void 0 : i.settings) == null ? void 0 : B.explore_level) ?? 3}/5, ${((te = i == null ? void 0 : i.settings) == null ? void 0 : te.cards) ?? 3} per batch. Earlier batches stay in History.`) })
        ] })
      ] }) : i ? G ? /* @__PURE__ */ r("p", { style: u, children: e("今天的卡片还没有生成。可以等下一次定时运行，或点上面的「再来一批」。", "No cards yet today. Wait for the next run, or press More above.") }) : /* @__PURE__ */ o("div", { style: { ...N, display: "grid", gap: 10 }, children: [
        /* @__PURE__ */ r("h3", { style: { margin: 0, fontSize: 16, color: n.strong }, children: e("第一次使用", "Getting started") }),
        /* @__PURE__ */ r("p", { style: { margin: 0, fontSize: 14, lineHeight: 1.7, color: n.strong }, children: e("不用先填任何东西。点下面的按钮，agent 会从 Kiro Crew 的 memory 和过往对话建立你的学习画像，再给出第一批卡片，通常要几分钟。以后每次运行都会自动更新画像。推送时间和探索档位可以在「设置」里改。", "Nothing to fill in first. Press the button and the agent builds your learner profile from your Kiro Crew memory and past chats, then delivers your first batch; this usually takes a few minutes. Every later run keeps the profile up to date. Change the schedule and exploration level in Settings.") }),
        /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ o(T, { color: n.ok, title: e("生成第一批", "Generate the first batch"), onClick: q, active: d.running, children: [
            d.running ? /* @__PURE__ */ r(pe, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ r(ue, { size: 14 }),
            d.running ? e("正在生成…", "Generating…") : e("生成第一批", "Generate the first batch")
          ] }),
          /* @__PURE__ */ o(T, { color: n.accent, title: e("去设置", "Open Settings"), onClick: () => c("settings"), children: [
            /* @__PURE__ */ r(we, { size: 14 }),
            e("去设置", "Open Settings")
          ] })
        ] })
      ] }) : /* @__PURE__ */ r("p", { style: u, children: e("读取中…", "Loading…") })),
      l === "history" && /* @__PURE__ */ r(Ct, { items: (i == null ? void 0 : i.history) || [], labels: Y, onAsk: Q, onMark: (y, I) => x(y, I) }),
      l === "profile" && /* @__PURE__ */ r(Lt, { p: G, log: (i == null ? void 0 : i.profile_log) || [], level: ((E = i == null ? void 0 : i.settings) == null ? void 0 : E.explore_level) ?? 3 }),
      l === "settings" && i && /* @__PURE__ */ r(Tt, { api: t, cron: d, settings: i.settings || {}, onSaved: w, notify: (y) => z({ msg: y }) })
    ] }) }),
    v && /* @__PURE__ */ o("div", { role: "status", style: {
      position: "fixed",
      left: "50%",
      bottom: 24,
      transform: "translateX(-50%)",
      zIndex: 50,
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "10px 14px",
      borderRadius: 12,
      fontSize: 13.5,
      color: n.strong,
      background: "var(--bg-elevated, var(--bg, #fff))",
      border: `1px solid ${n.border}`,
      boxShadow: "0 8px 24px rgba(0,0,0,.18)"
    }, children: [
      /* @__PURE__ */ r("span", { children: v.msg }),
      v.undo && /* @__PURE__ */ o(T, { color: n.accent, title: e("撤销", "Undo"), onClick: () => {
        const y = v.undo;
        z(null), y();
      }, children: [
        /* @__PURE__ */ r(Ye, { size: 13 }),
        e("撤销", "Undo")
      ] })
    ] }),
    /* @__PURE__ */ r("style", { children: "@keyframes spin{to{transform:rotate(360deg)}} details>summary::-webkit-details-marker{display:none} .zpd-page{container-type:inline-size} .zpd-body{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);column-gap:32px} @container (max-width:820px){.zpd-body{grid-template-columns:minmax(0,1fr)}}" })
  ] });
}
export {
  Nt as default
};
