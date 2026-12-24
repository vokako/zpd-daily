import { jsxs as o, jsx as t } from "react/jsx-runtime";
import * as Z from "@kirocrew/app-sdk";
import { useAppApi as je, useAppInfo as He, useChatLauncher as Ue } from "@kirocrew/app-sdk";
import { useState as k, useCallback as K, useEffect as re, useRef as be } from "react";
import { GraduationCap as Oe, Loader2 as pe, Sparkles as ue, MessagesSquare as Ge, RefreshCw as _e, Settings as ke, Undo2 as Be, Lightbulb as Ze, Compass as Ke, Footprints as Fe, FlaskConical as Ye, Telescope as $e, Target as qe, Star as ve, Check as Ce, HelpCircle as Je, ExternalLink as Qe, MessageCircleQuestion as Ve, Layers as xe, Save as Te, Play as Xe, CalendarClock as en, History as nn, ChevronDown as tn, ScrollText as rn } from "lucide-react";
const an = "/apps/zpd-daily/api/state", ln = "/apps/zpd-daily/api/feedback", fe = "/apps/zpd-daily/api/chat", on = "zpd-daily-chat";
let ze = "zh";
function sn() {
  var r;
  let n = "";
  try {
    n = ((r = Z.activeLocale) == null ? void 0 : r.call(Z)) || "";
  } catch {
  }
  return !n && typeof navigator < "u" && (n = navigator.language || ""), n.toLowerCase().startsWith("zh") ? "zh" : "en";
}
const e = (n, r) => ze === "en" ? r : n, De = () => ze === "en" ? "en-US" : "zh-CN", dn = "ZPD Daily", cn = "/apps/zpd-daily/api/settings", we = "/api/crons", pn = "zpd-daily/daily-refresh";
let j = "", H = "";
const Ae = () => e(`这是 ZPD Daily 的专用学习对话。以后这里的每个问题都请先读 ${j}/scripts/CHAT_GUIDE.md 并照做（APP=${j}，DATA=${H}）：按 ${H}/profile.json 里的学习画像调整解释深浅，已掌握的不再解释。读完回一句「好的」即可。`, `This is the dedicated ZPD Daily learning chat. For every question here, first read ${j}/scripts/CHAT_GUIDE.md and follow it (APP=${j}, DATA=${H}): adjust the depth to the learner profile in ${H}/profile.json and do not re-explain what is already mastered. Reply "OK" once you have read it.`), hn = 5 * 6e4, Pe = "Asia/Shanghai", a = {
  text: "var(--text, #1f2328)",
  strong: "var(--text-strong, var(--text, #111))",
  muted: "var(--muted, #6b7280)",
  border: "var(--border, rgba(127,127,127,.18))",
  card: "var(--card, var(--bg-elevated, transparent))",
  accent: "var(--accent, #4f7bf7)",
  danger: "var(--danger, #e5484d)",
  warn: "var(--warn, #f5a524)",
  ok: "var(--ok, #30a46c)"
}, I = (n, r = 14) => `color-mix(in srgb, ${n} ${r}%, transparent)`, W = {
  background: a.card,
  color: a.text,
  border: `1px solid ${a.border}`,
  borderRadius: 16,
  padding: "18px 20px",
  minWidth: 0
}, u = { fontSize: 12, color: a.muted, lineHeight: 1.5 }, Le = ["#8b5cf6", "#f59e0b", "#3e93de", "#30a46c", "#ec4899", "#e5484d", "#14b8a6", "#a16207", "#7c3aed", "#0891b2"], ge = new Proxy({
  research: "#6366f1",
  systems: "#0ea5e9",
  strategy: "#d97706",
  economics: "#059669",
  learning: "#db2777",
  industry: "#64748b"
}, {
  get: (n, r) => n[r] || (r ? Le[[...r].reduce((l, d) => l * 31 + d.charCodeAt(0) >>> 0, 7) % Le.length] : void 0)
}), un = {
  read: { on: "read", off: "unread", get label() {
    return e("已读", "Read");
  }, icon: /* @__PURE__ */ t(Ce, { size: 14 }), color: a.ok, get hint() {
    return e("标记已读，阅读记录会留在历史里", "Mark as read; it stays in your reading history");
  } },
  useful: { on: "useful", off: "unuseful", get label() {
    return e("有用", "Useful");
  }, icon: /* @__PURE__ */ t(ve, { size: 14 }), color: a.warn, get hint() {
    return e("标记有用：以后多推这一类，并接着讲这个主题", "Mark as useful: more like this, and a follow-up on the topic");
  } }
}, gn = (n) => ({
  read: e("已标记已读", "Marked as read"),
  unread: e("已取消已读", "Marked as unread"),
  useful: e("已标记有用，以后会多推这一类", "Marked as useful; you will get more like this"),
  unuseful: e("已取消有用", "No longer marked useful")
})[n];
function U(n) {
  if (!n) return "";
  const r = new Date(n);
  return isNaN(r.getTime()) ? String(n) : r.toLocaleString(De(), { timeZone: Pe, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: !1 });
}
function Ne(n) {
  if (!n) return "";
  const r = /* @__PURE__ */ new Date(`${n}T12:00:00+08:00`);
  return isNaN(r.getTime()) ? n : r.toLocaleDateString(De(), { timeZone: Pe, month: "long", day: "numeric", weekday: "short" });
}
function O({ color: n, children: r }) {
  return /* @__PURE__ */ t("span", { style: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    padding: "2px 9px",
    borderRadius: 999,
    fontSize: 11.5,
    fontWeight: 600,
    whiteSpace: "nowrap",
    color: n,
    background: I(n, 14)
  }, children: r });
}
function T({ onClick: n, active: r, color: l, title: d, children: i }) {
  const [c, m] = k(!1);
  return /* @__PURE__ */ t(
    "button",
    {
      type: "button",
      onClick: n,
      title: d,
      "aria-label": d,
      "aria-pressed": r,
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
        fontWeight: r ? 650 : 500,
        border: `1px solid ${r || c ? l : a.border}`,
        background: r ? I(l, 18) : c ? I(l, 8) : "transparent",
        color: r || c ? l : a.text,
        transition: "background .15s, border-color .15s"
      },
      children: i
    }
  );
}
function ee({ icon: n, label: r, color: l, children: d }) {
  return /* @__PURE__ */ o("div", { style: { display: "grid", gridTemplateColumns: "22px 1fr", gap: 8, alignItems: "start" }, children: [
    /* @__PURE__ */ t("span", { style: { width: 22, height: 22, borderRadius: 7, display: "grid", placeItems: "center", color: l, background: I(l, 14), marginTop: 1 }, children: n }),
    /* @__PURE__ */ o("div", { style: { minWidth: 0 }, children: [
      /* @__PURE__ */ t("div", { style: { ...u, fontWeight: 600, color: l }, children: r }),
      /* @__PURE__ */ t("div", { style: { fontSize: 14, lineHeight: 1.65, color: a.strong }, children: d })
    ] })
  ] });
}
function Me({ it: n, labels: r, onMark: l, onAsk: d }) {
  var w;
  const i = ge[n.area] || a.accent, [c, m] = k(!1), C = n.kind === "explore", p = Array.isArray(n.points) ? n.points : [], b = !p.length, v = !!n.read_at, g = !!n.useful_at, h = [
    n.example && /* @__PURE__ */ t(ee, { icon: /* @__PURE__ */ t(Ze, { size: 13 }), label: e("原文里的例子", "Example from the source"), color: a.warn, children: n.example }, "ex"),
    C && n.bridge && /* @__PURE__ */ t(ee, { icon: /* @__PURE__ */ t(Ke, { size: 13 }), label: e("和你的工作有什么关系", "Why it matters for your work"), color: i, children: n.bridge }, "br"),
    n.known && /* @__PURE__ */ t(ee, { icon: /* @__PURE__ */ t(Fe, { size: 13 }), label: e("你已经会的", "What you already know"), color: a.muted, children: n.known }, "kn"),
    b && n.next_step && /* @__PURE__ */ t(ee, { icon: /* @__PURE__ */ t(ue, { size: 13 }), label: e("新的一步", "The next step"), color: i, children: n.next_step }, "ns"),
    n.try && /* @__PURE__ */ t(ee, { icon: /* @__PURE__ */ t(Ye, { size: 13 }), label: e("动手试试（30 分钟内）", "Try it (under 30 min)"), color: a.ok, children: n.try }, "tr")
  ].filter(Boolean);
  return /* @__PURE__ */ o("article", { style: { ...W, display: "grid", gap: 14, borderLeft: `4px solid ${i}`, padding: "20px 24px", opacity: v && !g ? 0.92 : 1 }, children: [
    /* @__PURE__ */ o("header", { style: { display: "grid", gap: 6 }, children: [
      /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ o(O, { color: i, children: [
          C ? /* @__PURE__ */ t($e, { size: 12 }) : /* @__PURE__ */ t(qe, { size: 12 }),
          C ? e("探索", "Explore") : e("本职", "Core"),
          " · ",
          ((w = r[n.area]) == null ? void 0 : w.label) || n.area
        ] }),
        n.source && /* @__PURE__ */ t("span", { style: u, children: n.source }),
        /* @__PURE__ */ o("span", { style: { marginLeft: "auto", display: "flex", gap: 6 }, children: [
          g && /* @__PURE__ */ o(O, { color: a.warn, children: [
            /* @__PURE__ */ t(ve, { size: 11 }),
            e("有用", "Useful")
          ] }),
          v && /* @__PURE__ */ o(O, { color: a.ok, children: [
            /* @__PURE__ */ t(Ce, { size: 11 }),
            e("已读", "Read"),
            " ",
            U(n.read_at)
          ] })
        ] })
      ] }),
      /* @__PURE__ */ t("h3", { style: { margin: 0, color: a.strong, fontSize: 17, fontWeight: 680, lineHeight: 1.45 }, children: n.title }),
      n.takeaway && /* @__PURE__ */ t("p", { style: { margin: 0, fontSize: 15, lineHeight: 1.6, fontWeight: 600, color: i }, children: n.takeaway })
    ] }),
    (p.length > 0 || h.length > 0) && /* @__PURE__ */ o("div", { className: p.length && h.length ? "zpd-body" : void 0, style: { display: "grid", gap: 14 }, children: [
      p.length > 0 && /* @__PURE__ */ o("div", { children: [
        /* @__PURE__ */ t("div", { style: { ...u, fontWeight: 600, marginBottom: 4 }, children: e("对你是新的", "New to you") }),
        /* @__PURE__ */ t("ul", { style: { margin: 0, paddingLeft: 18, display: "grid", gap: 6, fontSize: 14, lineHeight: 1.65, color: a.strong }, children: p.map((z, f) => /* @__PURE__ */ t("li", { children: z }, f)) }),
        n.skipped && /* @__PURE__ */ t("div", { style: { ...u, marginTop: 6 }, children: n.skipped })
      ] }),
      h.length > 0 && /* @__PURE__ */ t("div", { style: { display: "grid", gap: 12, alignContent: "start" }, children: h })
    ] }),
    c && /* @__PURE__ */ t("div", { style: { padding: "10px 12px", borderRadius: 10, background: I(a.accent, 8), fontSize: 14, lineHeight: 1.6, color: a.strong }, children: n.check }),
    /* @__PURE__ */ o("footer", { style: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", paddingTop: 12, borderTop: `1px solid ${a.border}` }, children: [
      n.id && ["read", "useful"].map((z) => {
        const f = un[z], S = z === "read" ? v : g;
        return /* @__PURE__ */ o(
          T,
          {
            color: f.color,
            title: S ? e(`取消${f.label}`, `Undo ${f.label}`) : f.hint,
            active: S,
            onClick: () => l(n.id, S ? f.off : f.on),
            children: [
              f.icon,
              f.label
            ]
          },
          z
        );
      }),
      n.check && /* @__PURE__ */ o(
        "button",
        {
          type: "button",
          onClick: () => m((z) => !z),
          "aria-expanded": c,
          style: { display: "inline-flex", alignItems: "center", gap: 6, border: 0, background: "transparent", padding: "0 4px", cursor: "pointer", color: a.accent, fontSize: 13 },
          children: [
            /* @__PURE__ */ t(Je, { size: 14 }),
            c ? e("收起自测题", "Hide self-check") : e("看自测题", "Self-check")
          ]
        }
      ),
      /* @__PURE__ */ o("span", { style: { marginLeft: "auto", display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ o(
          "a",
          {
            href: n.link,
            target: "_blank",
            rel: "noreferrer",
            style: { display: "inline-flex", alignItems: "center", gap: 5, color: a.muted, fontSize: 12.5, textDecoration: "none" },
            children: [
              /* @__PURE__ */ t(Qe, { size: 13 }),
              e(`原文（可选${n.read_min ? `，约 ${n.read_min} 分钟` : ""}）`, `Source (optional${n.read_min ? `, about ${n.read_min} min` : ""})`)
            ]
          }
        ),
        /* @__PURE__ */ o(
          "button",
          {
            type: "button",
            onClick: () => d(n),
            style: { display: "inline-flex", alignItems: "center", gap: 6, border: `1px solid ${a.border}`, borderRadius: 9, height: 30, padding: "0 11px", background: "transparent", cursor: "pointer", color: a.accent, fontSize: 12.5 },
            children: [
              /* @__PURE__ */ t(Ve, { size: 14 }),
              e("问这张卡", "Ask about this")
            ]
          }
        )
      ] })
    ] })
  ] });
}
function yn(n) {
  return [
    e(
      `关于 ZPD Daily 卡片「${n.title}」（${n.date || ""} ${n.kind === "explore" ? "探索" : "本职"}，area: ${n.area}，topic_id: ${n.topic_id}）`,
      `About the ZPD Daily card "${n.title}" (${n.date || ""} ${n.kind === "explore" ? "explore" : "core"}, area: ${n.area}, topic_id: ${n.topic_id})`
    ),
    n.takeaway && `${e("结论", "Takeaway")}: ${n.takeaway}`,
    ...Array.isArray(n.points) ? n.points.map((l) => `- ${l}`) : [],
    n.example && `${e("例子", "Example")}: ${n.example}`,
    n.bridge && `${e("和工作的关系", "Why it matters")}: ${n.bridge}`,
    `${e("原文", "Source")}: ${n.link}`
  ].filter(Boolean).join(`
`);
}
function Ie(n, r) {
  return [e(`【ZPD Daily 提问】请按 ${j}/scripts/CHAT_GUIDE.md 回答，深浅按 ${H}/profile.json 的画像。`, `[ZPD Daily question] Answer per ${j}/scripts/CHAT_GUIDE.md, with depth set by the profile in ${H}/profile.json.`), r ? yn(r) : "", `${e("问题", "Question")}: ${n}`].filter(Boolean).join(`

`);
}
function fn(n, r, l, d) {
  const { openChat: i } = Ue(), c = be(r);
  re(() => {
    r && (c.current = r);
  }, [r]);
  const m = K(async () => {
    var v;
    if (c.current) return c.current;
    const p = await n.post("/api/chat/slots", { name: on, title: dn, agent: "kirocrew" }), b = (p == null ? void 0 : p.key) || (p == null ? void 0 : p.slot_key) || (p == null ? void 0 : p.name) || ((v = p == null ? void 0 : p.slot) == null ? void 0 : v.key) || "";
    if (!b) throw new Error(e("没有拿到会话 key", "No chat key returned"));
    return c.current = b, await n.post(fe, { slot: b }).catch(() => {
    }), b;
  }, [n]);
  return { open: K(async (p) => {
    try {
      const b = await m();
      l ? i(p ? { slotKey: b, message: Ie("", p), autoSend: !1 } : { slotKey: b }) : (i({ slotKey: b, message: p ? `${Ae()}

${Ie("", p)}` : Ae(), autoSend: !p }), await n.post(fe, { setup: b }).catch(() => {
      })), p && n.post(fe, { asked: `问这张卡：${p.title}`, status: "opened", item_id: p.id || "" }).catch(() => {
      });
    } catch (b) {
      d(`${e("打开学习对话失败", "Could not open the learning chat")}: ${String((b == null ? void 0 : b.message) || b)}`);
    }
  }, [n, m, l, i, d]) };
}
function mn({ value: n, onChange: r }) {
  const l = [
    { k: "today", label: e("今日", "Today"), icon: /* @__PURE__ */ t(ue, { size: 14 }) },
    { k: "history", label: e("历史", "History"), icon: /* @__PURE__ */ t(nn, { size: 14 }) },
    { k: "profile", label: e("我的画像", "My profile"), icon: /* @__PURE__ */ t(xe, { size: 14 }) },
    { k: "settings", label: e("设置", "Settings"), icon: /* @__PURE__ */ t(ke, { size: 14 }) }
  ];
  return /* @__PURE__ */ t("div", { role: "tablist", style: { display: "inline-flex", gap: 4, padding: 4, borderRadius: 12, border: `1px solid ${a.border}` }, children: l.map((d) => /* @__PURE__ */ o(
    "button",
    {
      role: "tab",
      type: "button",
      "aria-selected": n === d.k,
      onClick: () => r(d.k),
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
        fontWeight: n === d.k ? 650 : 500,
        background: n === d.k ? I(a.accent, 16) : "transparent",
        color: n === d.k ? a.accent : a.text
      },
      children: [
        d.icon,
        d.label
      ]
    },
    d.k
  )) });
}
const bn = () => [
  { k: "all", label: e("全部", "All") },
  { k: "useful", label: e("有用", "Useful") },
  { k: "read", label: e("已读", "Read") },
  { k: "unread", label: e("未读", "Unread") }
];
function xn({ h: n, labels: r, onMark: l, onAsk: d }) {
  var m;
  const [i, c] = k(!1);
  return /* @__PURE__ */ o("div", { style: { borderTop: `1px solid ${a.border}` }, children: [
    /* @__PURE__ */ o(
      "button",
      {
        type: "button",
        onClick: () => c((C) => !C),
        "aria-expanded": i,
        style: { display: "flex", flexWrap: "wrap", width: "100%", gap: "6px 10px", alignItems: "center", padding: "9px 2px", border: 0, background: "transparent", cursor: "pointer", color: a.text, textAlign: "left", fontSize: 13.5 },
        children: [
          /* @__PURE__ */ t("span", { style: { width: 8, height: 8, borderRadius: 99, flexShrink: 0, background: ge[n.area] || a.muted }, title: (m = r[n.area]) == null ? void 0 : m.label }),
          /* @__PURE__ */ o("span", { style: { flex: "1 1 260px", minWidth: 0 }, children: [
            /* @__PURE__ */ t("span", { style: { color: a.strong, fontWeight: 600 }, children: n.title }),
            n.takeaway && /* @__PURE__ */ t("span", { style: { ...u, display: "block" }, children: n.takeaway })
          ] }),
          /* @__PURE__ */ o("span", { style: { display: "flex", gap: 6, flexShrink: 0, alignItems: "center", marginLeft: "auto" }, children: [
            n.useful_at && /* @__PURE__ */ o(O, { color: a.warn, children: [
              /* @__PURE__ */ t(ve, { size: 11 }),
              e("有用", "Useful")
            ] }),
            n.read_at ? /* @__PURE__ */ o(O, { color: a.ok, children: [
              /* @__PURE__ */ t(Ce, { size: 11 }),
              e("已读", "Read"),
              " ",
              U(n.read_at)
            ] }) : /* @__PURE__ */ t("span", { style: u, children: e("未读", "Unread") }),
            /* @__PURE__ */ t(tn, { size: 15, color: a.muted, style: { transform: i ? "rotate(180deg)" : void 0, transition: "transform .15s" } })
          ] })
        ]
      }
    ),
    i && /* @__PURE__ */ t("div", { style: { padding: "4px 0 14px" }, children: /* @__PURE__ */ t(Me, { it: n, labels: r, onMark: l, onAsk: d }) })
  ] });
}
function wn({ items: n, labels: r, onMark: l, onAsk: d }) {
  const [i, c] = k("all");
  if (!n.length) return /* @__PURE__ */ t("p", { style: u, children: e("还没有历史记录。", "No history yet.") });
  const m = (g) => i === "all" || (i === "useful" ? !!g.useful_at : i === "read" ? !!g.read_at : !g.read_at), C = n.filter(m), p = {};
  C.forEach((g) => {
    (p[g.date] = p[g.date] || []).push(g);
  });
  const b = n.filter((g) => g.read_at).length, v = n.filter((g) => g.useful_at).length;
  return /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }, children: [
      bn().map((g) => /* @__PURE__ */ t(T, { color: a.accent, title: g.label, active: i === g.k, onClick: () => c(g.k), children: g.label }, g.k)),
      /* @__PURE__ */ t("span", { style: { ...u, marginLeft: "auto" }, children: e(`共 ${n.length} 张，已读 ${b}，有用 ${v}。点一行展开整张卡片。`, `${n.length} cards, ${b} read, ${v} useful. Click a row to open the full card.`) })
    ] }),
    !C.length && /* @__PURE__ */ t("p", { style: u, children: e("没有符合的卡片。", "No matching cards.") }),
    Object.entries(p).map(([g, h]) => /* @__PURE__ */ o("section", { style: W, children: [
      /* @__PURE__ */ o("h3", { style: { margin: "0 0 6px", fontSize: 14.5, color: a.strong }, children: [
        Ne(g),
        /* @__PURE__ */ t("span", { style: { ...u, marginLeft: 8, fontWeight: 400 }, children: e(`${h.length} 张`, `${h.length} cards`) })
      ] }),
      h.map((w) => /* @__PURE__ */ t(xn, { h: w, labels: r, onMark: l, onAsk: d }, w.id))
    ] }, g))
  ] });
}
function me({ title: n, hint: r, color: l, items: d, labels: i }) {
  return /* @__PURE__ */ o("section", { style: { ...W, borderTop: `3px solid ${l}` }, children: [
    /* @__PURE__ */ o("header", { style: { display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }, children: [
      /* @__PURE__ */ t("h3", { style: { margin: 0, fontSize: 15.5, color: a.strong }, children: n }),
      /* @__PURE__ */ t("span", { style: { ...u, marginLeft: "auto" }, children: e(`${d.length} 项`, `${d.length} items`) })
    ] }),
    /* @__PURE__ */ t("p", { style: { ...u, margin: "0 0 8px" }, children: r }),
    d.map((c) => {
      var m;
      return /* @__PURE__ */ o("details", { style: { padding: "7px 0", borderTop: `1px solid ${a.border}` }, children: [
        /* @__PURE__ */ o("summary", { style: { cursor: "pointer", fontSize: 13.5, lineHeight: 1.55, color: a.text, listStyle: "none" }, children: [
          c.area && /* @__PURE__ */ t("span", { style: { display: "inline-block", width: 8, height: 8, borderRadius: 99, marginRight: 8, background: ge[c.area] || a.muted }, title: (m = i[c.area]) == null ? void 0 : m.label }),
          c.topic,
          c.progress ? /* @__PURE__ */ t("span", { style: { ...u, marginLeft: 6 }, children: e(`已读 ${c.progress} 次`, `read ${c.progress}×`) }) : null
        ] }),
        /* @__PURE__ */ t("ul", { style: { ...u, margin: "6px 0 0", paddingLeft: 18 }, children: (c.evidence || []).map((C, p) => /* @__PURE__ */ t("li", { children: C }, p)) })
      ] }, c.id);
    })
  ] });
}
const te = [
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
], Re = (n, r) => Math.floor(n * r + 0.5);
function We(n, r) {
  const l = te[n], d = Re(l.explore, r), i = r - d, c = Re(l.fresh, r);
  return e(
    `每批 ${r} 张：本职 ${i} 张、探索 ${d} 张${c ? `，至少 ${c} 张是画像里没有的新主题` : "，接着讲你正在学和标了「有用」的主题"}`,
    `${r} per batch: ${i} core, ${d} explore${c ? `, at least ${c} on topics new to your profile` : ", continuing what you are learning and marked useful"}`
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
], kn = { mon: "MON", tue: "TUE", wed: "WED", thu: "THU", fri: "FRI", sat: "SAT", sun: "SUN" };
function $n(n, r) {
  const [l, d] = r.split(":").map((c) => parseInt(c, 10)), i = n.length === 7 ? "*" : he.filter(([c]) => n.includes(c)).map(([c]) => kn[c]).join(",");
  return `${d} ${l} * * ${i}`;
}
function Ee() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
}
const M = {
  width: "100%",
  boxSizing: "border-box",
  borderRadius: 10,
  border: `1px solid ${a.border}`,
  padding: "8px 10px",
  fontSize: 13.5,
  lineHeight: 1.5,
  background: "transparent",
  color: a.text,
  fontFamily: "inherit"
};
function vn(n) {
  const [r, l] = k(null), [d, i] = k(""), c = K(async () => {
    try {
      const h = await n.get(we), w = (h == null ? void 0 : h.jobs) || [];
      l(w.find((z) => z.name === pn) || w.find((z) => z.app === "zpd-daily") || null), i("");
    } catch (h) {
      i(String((h == null ? void 0 : h.message) || h));
    }
  }, [n]);
  re(() => {
    c();
  }, [c]);
  const [m, C] = k(!1), p = m || !!(r != null && r.is_running), b = be(null), v = be(!1);
  re(() => {
    var w;
    if (p ? v.current = !0 : v.current && (v.current = !1, (w = b.current) == null || w.call(b)), !p) return;
    const h = setInterval(c, 1e4);
    return () => clearInterval(h);
  }, [p, c]);
  const g = K(async (h) => {
    if (!r) throw new Error(d || e("没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。", "This app's scheduled job was not found. Approve the new permissions on the app's detail page, then try again."));
    C(!0);
    try {
      await n.post(`${we}/${encodeURIComponent(r.id)}/run`, {}), b.current = h || null, setTimeout(async () => {
        await c(), C(!1);
      }, 4e3);
    } catch (w) {
      throw C(!1), w;
    }
  }, [n, r, d, c]);
  return { job: r, err: d, reload: c, running: p, run: g };
}
function ne({ icon: n, title: r, hint: l, children: d }) {
  return /* @__PURE__ */ o("section", { style: { ...W, display: "grid", gap: 12 }, children: [
    /* @__PURE__ */ o("header", { style: { display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ t("span", { style: { alignSelf: "center", display: "grid", color: a.accent }, children: n }),
      /* @__PURE__ */ t("h3", { style: { margin: 0, fontSize: 15.5, color: a.strong }, children: r }),
      l && /* @__PURE__ */ t("span", { style: u, children: l })
    ] }),
    d
  ] });
}
function Cn({ api: n, cron: r, settings: l, onSaved: d, notify: i }) {
  var Se;
  const c = (l == null ? void 0 : l.schedule) || {}, [m, C] = k((l == null ? void 0 : l.explore_level) ?? 3), [p, b] = k((l == null ? void 0 : l.cards) ?? 3), [v, g] = k((l == null ? void 0 : l.language) || "auto"), [h, w] = k(c.days || he.map(([s]) => s)), [z, f] = k(c.time || "07:00"), [S, G] = k((l == null ? void 0 : l.name) || ""), [F, Y] = k((l == null ? void 0 : l.role) || ""), [E, ae] = k((l == null ? void 0 : l.curious) || ""), [q, le] = k((l == null ? void 0 : l.style) || ""), [J, ie] = k((l == null ? void 0 : l.notes_dir) || ""), [Q, oe] = k(((l == null ? void 0 : l.search_terms) || []).join("，")), [V, se] = k(((l == null ? void 0 : l.areas) || []).map((s) => `${s.label}：${(s.keywords || []).join("，")}`).join(`
`)), [D, B] = k(""), X = (s) => s.split(/[,，、;；]/).map((x) => x.trim()).filter(Boolean), P = async (s, x) => {
    B(s);
    try {
      const _ = await n.post(cn, x);
      if (_ && _.ok === !1) throw new Error(_.error || e("保存失败", "Save failed"));
      return d(), !0;
    } catch (_) {
      return i(`${e("保存失败", "Save failed")}: ${String((_ == null ? void 0 : _.message) || _)}`), !1;
    } finally {
      B("");
    }
  }, de = async (s) => {
    C(s), await P("level", { explore_level: s }) && i(e(`探索档位改为 ${s}：${te[s].label}。下一次推荐开始生效。`, `Exploration set to ${s}: ${te[s].label}. Applies from the next batch.`));
  }, ce = async (s) => {
    g(s), await P("lang", { language: s });
  }, y = async (s) => {
    b(s), await P("cards", { cards: s }) && i(e(`每批改为 ${s} 张。下一批开始生效。`, `${s} cards per batch from the next batch.`));
  }, L = async () => {
    if (!h.length) {
      i(e("至少选一天", "Pick at least one day"));
      return;
    }
    B("schedule");
    const s = Ee();
    try {
      if (!r.job) throw new Error(e("没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。", "This app's scheduled job was not found. Approve the new permissions on the app's detail page, then try again."));
      await n.patch(`${we}/${encodeURIComponent(r.job.id)}`, { cron: $n(h, z), timezone: s }), await P("schedule", { schedule: { days: h, time: z, timezone: s, job_id: r.job.id } }), await r.reload(), i(e("定时已更新", "Schedule updated"));
    } catch (x) {
      i(`${e("定时更新失败", "Schedule update failed")}: ${String((x == null ? void 0 : x.message) || x)}`);
    } finally {
      B("");
    }
  }, N = async () => {
    try {
      await r.run(d), i(e("已开始生成，完成后新卡片会出现在「今日」", "Generating. New cards will appear in Today when done."));
    } catch (s) {
      i(`${e("启动失败", "Could not start")}: ${String((s == null ? void 0 : s.message) || s)}`);
    }
  }, A = async () => {
    const s = V.split(`
`).map((x) => x.trim()).filter(Boolean).map((x, _) => {
      const [R, ye = ""] = x.split(/[:：]/);
      return { key: (R.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `area${_ + 1}`).slice(0, 24), label: R.trim(), keywords: X(ye) };
    });
    await P("profile", { name: S, role: F, curious: E, style: q, notes_dir: J, search_terms: X(Q), areas: s }) && i(e("已保存。画像会在下一次定时运行时按这些信息更新。", "Saved. Your profile will be updated from this on the next run."));
  }, $ = (Se = r.job) != null && Se.next_run_ts ? U(new Date(r.job.next_run_ts * 1e3).toISOString()) : "";
  return /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ o(ne, { icon: /* @__PURE__ */ t($e, { size: 16 }), title: e("探索与利用", "Explore vs. exploit"), hint: e("像强化学习一样：利用是接着讲你在学的，探索是带你去没去过的地方。", "As in reinforcement learning: exploit builds on what you are learning; explore takes you somewhere new."), children: [
      /* @__PURE__ */ t("div", { style: { display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 8 }, role: "radiogroup", "aria-label": e("探索档位", "Exploration level"), children: te.map((s) => {
        const x = s.n === m;
        return /* @__PURE__ */ o(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": x,
            onClick: () => de(s.n),
            disabled: !!D,
            style: {
              display: "grid",
              gap: 4,
              padding: "10px 8px",
              borderRadius: 12,
              cursor: "pointer",
              textAlign: "center",
              border: `1px solid ${x ? a.accent : a.border}`,
              background: x ? I(a.accent, 16) : "transparent",
              color: x ? a.accent : a.text
            },
            children: [
              /* @__PURE__ */ t("span", { style: { fontSize: 20, fontWeight: 750 }, children: s.n }),
              /* @__PURE__ */ t("span", { style: { fontSize: 12, fontWeight: 600 }, children: s.label })
            ]
          },
          s.n
        );
      }) }),
      /* @__PURE__ */ o("div", { style: { display: "flex", justifyContent: "space-between", ...u }, children: [
        /* @__PURE__ */ t("span", { children: e("← 利用（exploitation）", "← Exploitation") }),
        /* @__PURE__ */ t("span", { children: e("探索（exploration）→", "Exploration →") })
      ] }),
      /* @__PURE__ */ t("p", { style: { margin: 0, fontSize: 14, color: a.strong }, children: e(`当前 ${m} 档：${We(m, p)}。默认 3 档。`, `Level ${m}: ${We(m, p)}. Default is 3.`) })
    ] }),
    /* @__PURE__ */ t(ne, { icon: /* @__PURE__ */ t(ke, { size: 16 }), title: e("语言", "Language"), hint: e("界面语言。「自动」跟随 Kiro Crew 的界面语言。卡片和学习对话的语言按「关于你」里的表达偏好。", "App language. Auto follows the Kiro Crew UI language. Cards and the chat follow the writing style under About you."), children: /* @__PURE__ */ t("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, role: "radiogroup", "aria-label": e("语言", "Language"), children: [["auto", e("自动", "Auto")], ["zh", "中文"], ["en", "English"]].map(([s, x]) => {
      const _ = s === v;
      return /* @__PURE__ */ t(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": _,
          onClick: () => ce(s),
          disabled: !!D,
          style: {
            height: 34,
            padding: "0 14px",
            borderRadius: 10,
            cursor: "pointer",
            fontSize: 13.5,
            fontWeight: _ ? 650 : 500,
            border: `1px solid ${_ ? a.accent : a.border}`,
            background: _ ? I(a.accent, 16) : "transparent",
            color: _ ? a.accent : a.text
          },
          children: x
        },
        s
      );
    }) }) }),
    /* @__PURE__ */ o(ne, { icon: /* @__PURE__ */ t(xe, { size: 16 }), title: e("每批几张", "Cards per batch"), hint: e("定时推送和「再来一批」都按这个数生成。默认 3 张。", "Used by scheduled runs and More. Default is 3."), children: [
      /* @__PURE__ */ t("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, role: "radiogroup", "aria-label": e("每批条数", "Cards per batch"), children: [1, 2, 3, 4, 5, 6, 7, 8].map((s) => {
        const x = s === p;
        return /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": x,
            onClick: () => y(s),
            disabled: !!D,
            style: {
              width: 44,
              height: 36,
              borderRadius: 10,
              cursor: "pointer",
              fontSize: 14.5,
              fontWeight: x ? 700 : 500,
              border: `1px solid ${x ? a.accent : a.border}`,
              background: x ? I(a.accent, 16) : "transparent",
              color: x ? a.accent : a.text
            },
            children: s
          },
          s
        );
      }) }),
      /* @__PURE__ */ t("p", { style: { ...u, margin: 0 }, children: e("张数越多，每次生成越久。一批 5 张以上通常要 10 分钟以上。", "More cards take longer. 5 or more usually take over 10 minutes.") })
    ] }),
    /* @__PURE__ */ o(ne, { icon: /* @__PURE__ */ t(en, { size: 16 }), title: e("什么时候推送", "When to deliver"), hint: $ ? `${e("下次运行", "Next run")}: ${$}` : r.job ? "" : r.err ? `${e("读不到定时任务", "Cannot read the scheduled job")}: ${r.err}` : e("正在读取定时任务…", "Reading the scheduled job…"), children: [
      /* @__PURE__ */ o("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }, children: [
        /* @__PURE__ */ t("span", { style: { ...u, marginRight: 4 }, children: e("每周", "Every") }),
        he.map(([s, x, _]) => {
          const R = h.includes(s);
          return /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              "aria-pressed": R,
              onClick: () => w(R ? h.filter((ye) => ye !== s) : [...h, s]),
              style: {
                width: 36,
                height: 32,
                borderRadius: 9,
                cursor: "pointer",
                fontSize: 13.5,
                fontWeight: R ? 650 : 500,
                border: `1px solid ${R ? a.accent : a.border}`,
                background: R ? I(a.accent, 16) : "transparent",
                color: R ? a.accent : a.text
              },
              children: e(x, _)
            },
            s
          );
        }),
        /* @__PURE__ */ t(T, { color: a.muted, title: e("每天", "Daily"), onClick: () => w(he.map(([s]) => s)), children: e("每天", "Daily") }),
        /* @__PURE__ */ t(T, { color: a.muted, title: e("工作日", "Weekdays"), onClick: () => w(["mon", "tue", "wed", "thu", "fri"]), children: e("工作日", "Weekdays") }),
        /* @__PURE__ */ t(
          "input",
          {
            type: "time",
            value: z,
            onChange: (s) => f(s.target.value),
            "aria-label": e("时间", "Time"),
            style: { ...M, width: 120, marginLeft: 8 }
          }
        ),
        /* @__PURE__ */ t("span", { style: u, children: Ee() })
      ] }),
      /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ o(T, { color: a.accent, title: e("保存定时", "Save schedule"), onClick: L, active: D === "schedule", children: [
          /* @__PURE__ */ t(Te, { size: 14 }),
          e("保存定时", "Save schedule")
        ] }),
        /* @__PURE__ */ o(T, { color: a.ok, title: e("现在就生成一次", "Generate now"), onClick: N, active: r.running, children: [
          r.running ? /* @__PURE__ */ t(pe, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ t(Xe, { size: 14 }),
          r.running ? e("正在生成…", "Generating…") : e("现在生成一次", "Generate now")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ o(ne, { icon: /* @__PURE__ */ t(xe, { size: 16 }), title: e("关于你", "About you"), hint: e(
      `都可以不填：定时 agent 每次运行都会按 Kiro Crew 的 memory、过往对话、你的阅读记录和学习对话自动更新这里，改动记在「我的画像」的更新记录里。${l != null && l.agent_edited_at ? `上次由 agent 更新：${U(l.agent_edited_at)}。` : ""}你手动改过的字段，agent 14 天内不动。`,
      `All optional: on every run the agent updates this from your Kiro Crew memory, past chats, reading history and the learning chat; each change is logged under My profile.${l != null && l.agent_edited_at ? ` Last updated by the agent: ${U(l.agent_edited_at)}.` : ""} Fields you edit by hand are left alone for 14 days.`
    ), children: [
      /* @__PURE__ */ o("div", { style: { display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }, children: [
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
          e("称呼", "Name"),
          /* @__PURE__ */ t("input", { style: M, value: S, onChange: (s) => G(s.target.value), placeholder: e("例如：小林", "e.g. Alex") })
        ] }),
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
          e("你的笔记或周报目录（可选，本机路径）", "Notes or weekly-report folder (optional, local path)"),
          /* @__PURE__ */ t("input", { style: M, value: J, onChange: (s) => ie(s.target.value), placeholder: e("例如：~/notes/weekly", "e.g. ~/notes/weekly") })
        ] })
      ] }),
      /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
        e("你的工作（一两句）", "Your work (a sentence or two)"),
        /* @__PURE__ */ t("textarea", { style: M, rows: 2, value: F, onChange: (s) => Y(s.target.value), placeholder: e("例如：后端工程师，负责支付系统，最近在做服务拆分", "e.g. Backend engineer on a payments system, splitting it into services") })
      ] }),
      /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
        e("表达偏好（卡片和学习对话都按这个写；留空时 agent 按你平时的说法总结）", "Writing style (cards and the chat follow it; left empty, the agent infers it from how you write)"),
        /* @__PURE__ */ t("input", { style: M, value: q, onChange: (s) => le(s.target.value), placeholder: e("例如：中文，技术词保留英文，句子短", "e.g. English, plain words, short sentences") })
      ] }),
      /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
        e("本职领域（一行一个，格式「名称：关键词，关键词」）", 'Work areas (one per line, "Name: keyword, keyword")'),
        /* @__PURE__ */ t("textarea", { style: M, rows: 4, value: V, onChange: (s) => se(s.target.value), placeholder: e(`支付系统：payment，清结算，对账
微服务：service mesh，gRPC，拆分`, `Payments: payment, settlement, reconciliation
Microservices: service mesh, gRPC`) })
      ] }),
      /* @__PURE__ */ o("div", { style: { display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }, children: [
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
          e("想去的方向", "Where you want to go"),
          /* @__PURE__ */ t("input", { style: M, value: E, onChange: (s) => ae(s.target.value), placeholder: e("例如：认知科学、组织设计、经济学", "e.g. cognitive science, org design, economics") })
        ] }),
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...u }, children: [
          e("新闻搜索词（逗号分隔）", "News search terms (comma-separated)"),
          /* @__PURE__ */ t("input", { style: M, value: Q, onChange: (s) => oe(s.target.value), placeholder: e("例如：OpenAI，Kubernetes", "e.g. OpenAI, Kubernetes") })
        ] })
      ] }),
      /* @__PURE__ */ t("div", { children: /* @__PURE__ */ o(T, { color: a.accent, title: e("保存", "Save"), onClick: A, active: D === "profile", children: [
        /* @__PURE__ */ t(Te, { size: 14 }),
        e("保存", "Save")
      ] }) })
    ] })
  ] });
}
function zn({ log: n }) {
  return /* @__PURE__ */ o("section", { style: W, children: [
    /* @__PURE__ */ o("header", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }, children: [
      /* @__PURE__ */ t(rn, { size: 15, color: a.accent }),
      /* @__PURE__ */ t("h3", { style: { margin: 0, fontSize: 15.5, color: a.strong }, children: e("画像更新记录", "Profile updates") }),
      /* @__PURE__ */ t("span", { style: { ...u, marginLeft: "auto" }, children: e("每次定时运行时，agent 按 Kiro Crew 历史、阅读记录和学习对话更新", "Updated by the agent on each run, from your Kiro Crew history, reading and the chat") })
    ] }),
    !n.length && /* @__PURE__ */ t("p", { style: { ...u, margin: 0 }, children: e("还没有更新记录。下一次运行会写下第一条。", "No updates yet. The next run will write the first one.") }),
    n.map((r, l) => /* @__PURE__ */ o("details", { open: l === 0, style: { padding: "8px 0", borderTop: `1px solid ${a.border}` }, children: [
      /* @__PURE__ */ o("summary", { style: { cursor: "pointer", fontSize: 13.5, lineHeight: 1.55, color: a.text, listStyle: "none" }, children: [
        /* @__PURE__ */ t("span", { style: { ...u, marginRight: 8 }, children: U(r.at) }),
        r.summary,
        /* @__PURE__ */ t("span", { style: { ...u, marginLeft: 6 }, children: e(`${(r.changes || []).length} 处变化`, `${(r.changes || []).length} changes`) })
      ] }),
      (r.changes || []).length > 0 && /* @__PURE__ */ t("ul", { style: { ...u, margin: "6px 0 0", paddingLeft: 18 }, children: r.changes.map((d, i) => /* @__PURE__ */ t("li", { children: d }, i)) })
    ] }, l))
  ] });
}
function Sn({ p: n, log: r, level: l }) {
  var i;
  if (!n) return /* @__PURE__ */ t("p", { style: u, children: e("画像还没有生成。点「再来一批」，agent 会从 Kiro Crew 的历史自动建立。", "No profile yet. Press More and the agent builds it from your Kiro Crew history.") });
  const d = n.areas || {};
  return /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ o("div", { style: { ...W, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }, children: [
      /* @__PURE__ */ t("span", { style: { ...u, marginRight: 4 }, children: e("探索档位", "Exploration") }),
      /* @__PURE__ */ o(O, { color: a.accent, children: [
        /* @__PURE__ */ t($e, { size: 12 }),
        l,
        " / 5 · ",
        (i = te[l]) == null ? void 0 : i.label
      ] }),
      /* @__PURE__ */ t("span", { style: { ...u, marginRight: 12 }, children: e("（在「设置」里调）", "(change it in Settings)") }),
      /* @__PURE__ */ t("span", { style: { ...u, marginRight: 4 }, children: e("领域", "Areas") }),
      Object.entries(d).map(([c, m]) => /* @__PURE__ */ o(O, { color: ge[c] || a.muted, children: [
        m.explore ? e("探索 · ", "Explore · ") : "",
        m.label
      ] }, c))
    ] }),
    /* @__PURE__ */ t(zn, { log: r }),
    /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14, alignItems: "start", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }, children: [
      /* @__PURE__ */ t(me, { title: e("已掌握", "Mastered"), hint: e("做得好的事。卡片从这里搭桥，不再推。", "What you do well. Cards build from here and do not repeat it."), color: a.ok, items: n.mastered || [], labels: d }),
      /* @__PURE__ */ t(me, { title: e("正在学", "Learning"), hint: e("最近在问、刚开始做的事。利用卡片主要从这里出。", "What you are asking about or starting. Exploit cards come from here."), color: a.accent, items: n.learning || [], labels: d }),
      /* @__PURE__ */ t(me, { title: e("太远", "Too far"), hint: e("眼下用不上，暂时不推。", "Not useful yet; skipped for now."), color: a.muted, items: n.far || [], labels: d })
    ] })
  ] });
}
function Rn() {
  var ie, Q, oe, V, se, D, B, X, P, de, ce;
  const n = je(), r = He();
  try {
    (ie = Z.useLanguageGeneration) == null || ie.call(Z);
  } catch {
  }
  const [l, d] = k("today"), [i, c] = k(null), [m, C] = k(""), [p, b] = k(!1), [v, g] = k(null), h = vn(n), w = K(async () => {
    var y, L, N, A;
    b(!0);
    try {
      const $ = await n.get(an);
      j = ((y = $ == null ? void 0 : $.paths) == null ? void 0 : y.app_root) || j, ze = ((L = $ == null ? void 0 : $.settings) == null ? void 0 : L.language) === "zh" || ((N = $ == null ? void 0 : $.settings) == null ? void 0 : N.language) === "en" ? $.settings.language : sn(), H = ((A = $ == null ? void 0 : $.paths) == null ? void 0 : A.data_dir) || H, c($), C("");
    } catch ($) {
      C(String(($ == null ? void 0 : $.message) || $));
    } finally {
      b(!1);
    }
  }, [n]), z = K(async (y, L, N) => {
    try {
      const A = await n.post(ln, { item_id: y, kind: L });
      if (A && A.ok === !1) throw new Error(A.error || e("记录失败", "Could not save"));
      const $ = { read: "unread", unread: "read", useful: "unuseful", unuseful: "useful" };
      g({ msg: gn(L) || e("已记录", "Saved"), undo: N === void 0 ? () => z(y, $[L], "") : void 0 });
    } catch (A) {
      g({ msg: `${e("记录失败", "Could not save")}: ${String((A == null ? void 0 : A.message) || A)}` });
    }
    w();
  }, [n, w]);
  re(() => {
    if (w(), (r == null ? void 0 : r.active) === !1) return;
    const y = setInterval(w, hn);
    return () => clearInterval(y);
  }, [w, r == null ? void 0 : r.active]), re(() => {
    if (!v) return;
    const y = setTimeout(() => g(null), 6e3);
    return () => clearTimeout(y);
  }, [v]);
  const f = (i == null ? void 0 : i.today) || null, S = (f == null ? void 0 : f.items) || [], G = (i == null ? void 0 : i.profile) || null, F = (G == null ? void 0 : G.areas) || {}, Y = async () => {
    try {
      await h.run(() => {
        w(), g({ msg: e("新的一批到了", "New cards are here") });
      }), g({ msg: e("正在生成新的一批，通常要几分钟。完成后会自动显示。", "Generating a new batch. This usually takes a few minutes; it shows up when done.") });
    } catch (y) {
      g({ msg: `${e("启动失败", "Could not start")}: ${String((y == null ? void 0 : y.message) || y)}` });
    }
  }, E = S.filter((y) => y.read_at).length, ae = S.filter((y) => y.useful_at).length, q = S.filter((y) => y.kind === "explore").length, le = fn(n, ((Q = i == null ? void 0 : i.chat) == null ? void 0 : Q.slot) || "", !!((oe = i == null ? void 0 : i.chat) != null && oe.setup), (y) => g({ msg: y })), J = (y) => le.open({ ...y, date: y.date || (f == null ? void 0 : f.date) });
  return /* @__PURE__ */ o("div", { style: { height: "100%", display: "flex", minHeight: 0, color: a.text }, children: [
    /* @__PURE__ */ t("div", { style: { flex: 1, minWidth: 0, overflowY: "auto" }, children: /* @__PURE__ */ o("div", { className: "zpd-page", style: { display: "grid", gap: 16, alignContent: "start", padding: "22px 26px 40px", maxWidth: 1400, margin: "0 auto" }, children: [
      /* @__PURE__ */ o("div", { style: { ...W, padding: "22px 24px", background: `linear-gradient(135deg, ${I("#30a46c", 12)}, ${I("#4f7bf7", 12)})` }, children: [
        /* @__PURE__ */ o("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ t(Oe, { size: 20, color: "#30a46c" }),
          /* @__PURE__ */ t("h1", { style: { margin: 0, fontSize: 20, fontWeight: 700, color: a.strong }, children: "ZPD Daily" }),
          /* @__PURE__ */ o("span", { style: u, children: [
            f ? `${Ne(f.date)}${f.batch > 1 ? e(` 第 ${f.batch} 批`, ` batch ${f.batch}`) : ""} · ${e("更新于", "updated")} ${U(f.generated_at)}` : "",
            (V = h.job) != null && V.next_run_ts ? `${f ? " · " : ""}${e("下次定时", "next run")} ${U(new Date(h.job.next_run_ts * 1e3).toISOString())}` : ""
          ] }),
          /* @__PURE__ */ o("span", { style: { marginLeft: "auto", display: "flex", gap: 8 }, children: [
            /* @__PURE__ */ o(T, { onClick: Y, color: a.ok, title: e("再生成一批新卡片", "Generate a new batch"), active: h.running, children: [
              h.running ? /* @__PURE__ */ t(pe, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ t(ue, { size: 14 }),
              h.running ? e("生成中…", "Generating…") : e("再来一批", "More")
            ] }),
            /* @__PURE__ */ o(T, { onClick: () => le.open(null), color: a.accent, title: e("打开 ZPD 学习对话", "Open the ZPD learning chat"), children: [
              /* @__PURE__ */ t(Ge, { size: 14 }),
              e("提问", "Ask")
            ] }),
            /* @__PURE__ */ o(T, { onClick: w, color: a.accent, title: e("重新读取", "Reload"), children: [
              /* @__PURE__ */ t(_e, { size: 14, style: { animation: p ? "spin 1s linear infinite" : void 0 } }),
              e("重新读取", "Reload")
            ] })
          ] })
        ] }),
        /* @__PURE__ */ o("p", { style: { margin: "10px 0 0", fontSize: 14.5, lineHeight: 1.7, color: a.strong }, children: [
          e(
            `每批 ${((se = i == null ? void 0 : i.settings) == null ? void 0 : se.cards) ?? 3} 张卡片，直接写出原文里对你是新的部分，不用打开原文也能读完。读完点「已读」，觉得有用点「有用」，以后会多推这一类；看完还想要，点「再来一批」。`,
            `${((D = i == null ? void 0 : i.settings) == null ? void 0 : D.cards) ?? 3} cards per batch, each telling you what in the source is new to you, so you do not need to open it. Mark Read when done and Useful for more like it; want more now, press More.`
          ),
          S.length > 0 && e(` 今天 ${S.length} 张（探索 ${q} 张），已读 ${E} 张，有用 ${ae} 张。`, ` Today: ${S.length} cards (${q} explore), ${E} read, ${ae} useful.`)
        ] }),
        (f == null ? void 0 : f.note) && /* @__PURE__ */ t("p", { style: { ...u, margin: "6px 0 0" }, children: f.note })
      ] }),
      /* @__PURE__ */ o("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ t(mn, { value: l, onChange: d }),
        m && /* @__PURE__ */ o(O, { color: a.danger, children: [
          e("读取失败", "Load failed"),
          ": ",
          m
        ] })
      ] }),
      l === "today" && (S.length ? /* @__PURE__ */ o("div", { style: { display: "grid", gap: 16 }, children: [
        S.map((y) => /* @__PURE__ */ t(Me, { it: y, labels: F, onAsk: J, onMark: (L, N) => z(L, N) }, y.id)),
        /* @__PURE__ */ o("div", { style: { ...W, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", justifyContent: "center", textAlign: "center", padding: "22px 24px", borderStyle: "dashed" }, children: [
          /* @__PURE__ */ o("span", { style: { fontSize: 14, color: a.strong }, children: [
            E >= S.length ? e("这一批都读完了。", "All read in this batch.") : e(`这一批还有 ${S.length - E} 张没读。`, `${S.length - E} left to read in this batch.`),
            (f == null ? void 0 : f.batch) > 1 ? e(` 今天第 ${f.batch} 批。`, ` Batch ${f.batch} today.`) : ""
          ] }),
          /* @__PURE__ */ o(T, { color: a.accent, title: e("按当前画像、探索档位和每批条数再生成一批", "Generate another batch with your current profile and settings"), onClick: Y, active: h.running, children: [
            h.running ? /* @__PURE__ */ t(pe, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ t(_e, { size: 14 }),
            h.running ? e("正在生成新的一批…", "Generating a new batch…") : e("再来一批", "More")
          ] }),
          /* @__PURE__ */ t("span", { style: u, children: e(`当前探索档位 ${((B = i == null ? void 0 : i.settings) == null ? void 0 : B.explore_level) ?? 3}/5，每批 ${((X = i == null ? void 0 : i.settings) == null ? void 0 : X.cards) ?? 3} 张，前面几批会留在「历史」里。`, `Exploration ${((P = i == null ? void 0 : i.settings) == null ? void 0 : P.explore_level) ?? 3}/5, ${((de = i == null ? void 0 : i.settings) == null ? void 0 : de.cards) ?? 3} per batch. Earlier batches stay in History.`) })
        ] })
      ] }) : i ? G ? /* @__PURE__ */ t("p", { style: u, children: e("今天的卡片还没有生成。可以等下一次定时运行，或点上面的「再来一批」。", "No cards yet today. Wait for the next run, or press More above.") }) : /* @__PURE__ */ o("div", { style: { ...W, display: "grid", gap: 10 }, children: [
        /* @__PURE__ */ t("h3", { style: { margin: 0, fontSize: 16, color: a.strong }, children: e("第一次使用", "Getting started") }),
        /* @__PURE__ */ t("p", { style: { margin: 0, fontSize: 14, lineHeight: 1.7, color: a.strong }, children: e("不用先填任何东西。点下面的按钮，agent 会从 Kiro Crew 的 memory 和过往对话建立你的学习画像，再给出第一批卡片，通常要几分钟。以后每次运行都会自动更新画像。推送时间和探索档位可以在「设置」里改。", "Nothing to fill in first. Press the button and the agent builds your learner profile from your Kiro Crew memory and past chats, then delivers your first batch; this usually takes a few minutes. Every later run keeps the profile up to date. Change the schedule and exploration level in Settings.") }),
        /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ o(T, { color: a.ok, title: e("生成第一批", "Generate the first batch"), onClick: Y, active: h.running, children: [
            h.running ? /* @__PURE__ */ t(pe, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ t(ue, { size: 14 }),
            h.running ? e("正在生成…", "Generating…") : e("生成第一批", "Generate the first batch")
          ] }),
          /* @__PURE__ */ o(T, { color: a.accent, title: e("去设置", "Open Settings"), onClick: () => d("settings"), children: [
            /* @__PURE__ */ t(ke, { size: 14 }),
            e("去设置", "Open Settings")
          ] })
        ] })
      ] }) : /* @__PURE__ */ t("p", { style: u, children: e("读取中…", "Loading…") })),
      l === "history" && /* @__PURE__ */ t(wn, { items: (i == null ? void 0 : i.history) || [], labels: F, onAsk: J, onMark: (y, L) => z(y, L) }),
      l === "profile" && /* @__PURE__ */ t(Sn, { p: G, log: (i == null ? void 0 : i.profile_log) || [], level: ((ce = i == null ? void 0 : i.settings) == null ? void 0 : ce.explore_level) ?? 3 }),
      l === "settings" && i && /* @__PURE__ */ t(Cn, { api: n, cron: h, settings: i.settings || {}, onSaved: w, notify: (y) => g({ msg: y }) })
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
      color: a.strong,
      background: "var(--bg-elevated, var(--bg, #fff))",
      border: `1px solid ${a.border}`,
      boxShadow: "0 8px 24px rgba(0,0,0,.18)"
    }, children: [
      /* @__PURE__ */ t("span", { children: v.msg }),
      v.undo && /* @__PURE__ */ o(T, { color: a.accent, title: e("撤销", "Undo"), onClick: () => {
        const y = v.undo;
        g(null), y();
      }, children: [
        /* @__PURE__ */ t(Be, { size: 13 }),
        e("撤销", "Undo")
      ] })
    ] }),
    /* @__PURE__ */ t("style", { children: "@keyframes spin{to{transform:rotate(360deg)}} details>summary::-webkit-details-marker{display:none} .zpd-page{container-type:inline-size} .zpd-body{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);column-gap:32px} @container (max-width:820px){.zpd-body{grid-template-columns:minmax(0,1fr)}}" })
  ] });
}
export {
  Rn as default
};
