import { jsxs as o, jsx as t, Fragment as nt } from "react/jsx-runtime";
import * as X from "@kirocrew/app-sdk";
import { useAppApi as rt, useAppInfo as at, useChatLauncher as lt } from "@kirocrew/app-sdk";
import { useState as k, useCallback as V, useEffect as ce, useRef as ve } from "react";
import { GraduationCap as it, Loader2 as me, Sparkles as xe, MessagesSquare as ot, RefreshCw as Ee, History as Be, ChevronDown as Ge, Settings as _e, Undo2 as st, Lightbulb as dt, Compass as ct, Footprints as pt, FlaskConical as ht, Telescope as Te, Target as Ke, ThumbsDown as Ae, Star as Ie, Check as We, HelpCircle as ut, ExternalLink as gt, MessageCircleQuestion as yt, X as ft, Layers as Ce, BookMarked as mt, Save as Ne, Play as bt, CalendarClock as xt, ScrollText as kt } from "lucide-react";
const wt = "/apps/zpd-daily/api/state", $t = "/apps/zpd-daily/api/feedback", we = "/apps/zpd-daily/api/chat", vt = "zpd-daily-chat";
let Le = "zh";
function Ct() {
  var s;
  let n = "";
  try {
    n = ((s = X.activeLocale) == null ? void 0 : s.call(X)) || "";
  } catch {
  }
  return !n && typeof navigator < "u" && (n = navigator.language || ""), n.toLowerCase().startsWith("zh") ? "zh" : "en";
}
const e = (n, s) => Le === "en" ? s : n, Ze = () => Le === "en" ? "en-US" : "zh-CN", St = "ZPD Daily", zt = "/apps/zpd-daily/api/settings", Se = "/api/crons", _t = "zpd-daily/daily-refresh";
let O = "", B = "";
const Pe = () => e(`这是 ZPD Daily 的专用学习对话。以后这里的每个问题都请先读 ${O}/scripts/CHAT_GUIDE.md 并照做（APP=${O}，DATA=${B}）：按 ${B}/profile.json 里的学习画像调整解释深浅，已掌握的不再解释。读完回一句「好的」即可。`, `This is the dedicated ZPD Daily learning chat. For every question here, first read ${O}/scripts/CHAT_GUIDE.md and follow it (APP=${O}, DATA=${B}): adjust the depth to the learner profile in ${B}/profile.json and do not re-explain what is already mastered. Reply "OK" once you have read it.`), Tt = 5 * 6e4, Fe = "Asia/Shanghai", r = {
  text: "var(--text, #1f2328)",
  strong: "var(--text-strong, var(--text, #111))",
  muted: "var(--muted, #6b7280)",
  border: "var(--border, rgba(127,127,127,.18))",
  card: "var(--card, var(--bg-elevated, transparent))",
  accent: "var(--accent, #4f7bf7)",
  danger: "var(--danger, #e5484d)",
  warn: "var(--warn, #f5a524)",
  ok: "var(--ok, #30a46c)"
}, A = (n, s = 14) => `color-mix(in srgb, ${n} ${s}%, transparent)`, P = {
  background: r.card,
  color: r.text,
  border: `1px solid ${r.border}`,
  borderRadius: 16,
  padding: "18px 20px",
  minWidth: 0
}, y = { fontSize: 12, color: r.muted, lineHeight: 1.5 }, Me = ["#8b5cf6", "#f59e0b", "#3e93de", "#30a46c", "#ec4899", "#e5484d", "#14b8a6", "#a16207", "#7c3aed", "#0891b2"], ke = new Proxy({
  research: "#6366f1",
  classics: "#b45309",
  systems: "#0ea5e9",
  strategy: "#d97706",
  economics: "#059669",
  learning: "#db2777",
  industry: "#64748b"
}, {
  get: (n, s) => n[s] || (s ? Me[[...s].reduce((l, h) => l * 31 + h.charCodeAt(0) >>> 0, 7) % Me.length] : void 0)
}), At = {
  read: { on: "read", off: "unread", get label() {
    return e("已读", "Read");
  }, icon: /* @__PURE__ */ t(We, { size: 14 }), color: r.ok, get hint() {
    return e("标记已读，阅读记录会留在历史里", "Mark as read; it stays in your reading history");
  } },
  useful: { on: "useful", off: "unuseful", get label() {
    return e("有用", "Useful");
  }, icon: /* @__PURE__ */ t(Ie, { size: 14 }), color: r.warn, get hint() {
    return e("标记有用：以后多推这一类，并接着讲这个主题", "Mark as useful: more like this, and a follow-up on the topic");
  } },
  dislike: { on: "dislike", off: "undislike", get label() {
    return e("不感兴趣", "Not interested");
  }, icon: /* @__PURE__ */ t(Ae, { size: 14 }), color: r.muted, get hint() {
    return e("不感兴趣：记为一次推荐失败，以后避开这一类", "Not interested: logged as a missed recommendation; similar ones are avoided");
  } }
}, It = (n) => ({
  read: e("已标记已读", "Marked as read"),
  unread: e("已取消已读", "Marked as unread"),
  useful: e("已标记有用，以后会多推这一类", "Marked as useful; you will get more like this"),
  unuseful: e("已取消有用", "No longer marked useful"),
  dislike: e("已记为不感兴趣，以后会避开这一类", "Marked not interested; similar ones will be avoided"),
  undislike: e("已取消不感兴趣", "No longer marked not interested")
})[n];
function G(n) {
  if (!n) return "";
  const s = new Date(n);
  return isNaN(s.getTime()) ? String(n) : s.toLocaleString(Ze(), { timeZone: Fe, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: !1 });
}
function Ye(n) {
  if (!n) return "";
  const s = /* @__PURE__ */ new Date(`${n}T12:00:00+08:00`);
  return isNaN(s.getTime()) ? n : s.toLocaleDateString(Ze(), { timeZone: Fe, month: "long", day: "numeric", weekday: "short" });
}
function N({ color: n, children: s }) {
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
    background: A(n, 14)
  }, children: s });
}
function I({ onClick: n, active: s, color: l, title: h, children: i }) {
  const [c, f] = k(!1);
  return /* @__PURE__ */ t(
    "button",
    {
      type: "button",
      onClick: n,
      title: h,
      "aria-label": h,
      "aria-pressed": s,
      onMouseEnter: () => f(!0),
      onMouseLeave: () => f(!1),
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
        fontWeight: s ? 650 : 500,
        border: `1px solid ${s || c ? l : r.border}`,
        background: s ? A(l, 18) : c ? A(l, 8) : "transparent",
        color: s || c ? l : r.text,
        transition: "background .15s, border-color .15s"
      },
      children: i
    }
  );
}
function se({ icon: n, label: s, color: l, children: h }) {
  return /* @__PURE__ */ o("div", { style: { display: "grid", gridTemplateColumns: "22px 1fr", gap: 8, alignItems: "start" }, children: [
    /* @__PURE__ */ t("span", { style: { width: 22, height: 22, borderRadius: 7, display: "grid", placeItems: "center", color: l, background: A(l, 14), marginTop: 1 }, children: n }),
    /* @__PURE__ */ o("div", { style: { minWidth: 0 }, children: [
      /* @__PURE__ */ t("div", { style: { ...y, fontWeight: 600, color: l }, children: s }),
      /* @__PURE__ */ t("div", { style: { fontSize: 14, lineHeight: 1.65, color: r.strong }, children: h })
    ] })
  ] });
}
function ze({ it: n, labels: s, onMark: l, onAsk: h }) {
  var v;
  const i = ke[n.area] || r.accent, [c, f] = k(!1), m = n.kind === "explore", g = Array.isArray(n.points) ? n.points : [], w = !g.length, z = !!n.read_at, T = !!n.useful_at, d = [
    n.example && /* @__PURE__ */ t(se, { icon: /* @__PURE__ */ t(dt, { size: 13 }), label: e("原文里的例子", "Example from the source"), color: r.warn, children: n.example }, "ex"),
    m && n.bridge && /* @__PURE__ */ t(se, { icon: /* @__PURE__ */ t(ct, { size: 13 }), label: e("和你的工作有什么关系", "Why it matters for your work"), color: i, children: n.bridge }, "br"),
    n.known && /* @__PURE__ */ t(se, { icon: /* @__PURE__ */ t(pt, { size: 13 }), label: e("你已经会的", "What you already know"), color: r.muted, children: n.known }, "kn"),
    w && n.next_step && /* @__PURE__ */ t(se, { icon: /* @__PURE__ */ t(xe, { size: 13 }), label: e("新的一步", "The next step"), color: i, children: n.next_step }, "ns"),
    n.try && /* @__PURE__ */ t(se, { icon: /* @__PURE__ */ t(ht, { size: 13 }), label: e("动手试试（30 分钟内）", "Try it (under 30 min)"), color: r.ok, children: n.try }, "tr")
  ].filter(Boolean);
  return /* @__PURE__ */ o("article", { style: { ...P, display: "grid", gap: 14, borderLeft: `4px solid ${i}`, padding: "20px 24px", opacity: z && !T ? 0.92 : 1 }, children: [
    /* @__PURE__ */ o("header", { style: { display: "grid", gap: 6 }, children: [
      /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ o(N, { color: i, children: [
          m ? /* @__PURE__ */ t(Te, { size: 12 }) : /* @__PURE__ */ t(Ke, { size: 12 }),
          n.area === "classics" ? e("经典", "Classic") : m ? e("探索", "Explore") : e("本职", "Core"),
          " · ",
          n.area === "classics" ? [n.discipline, n.year].filter(Boolean).join(" · ") : ((v = s[n.area]) == null ? void 0 : v.label) || n.area
        ] }),
        n.source && /* @__PURE__ */ t("span", { style: y, children: n.source }),
        (n.tags || []).map((C) => /* @__PURE__ */ o("span", { style: { fontSize: 11.5, padding: "1px 8px", borderRadius: 999, color: r.muted, border: `1px solid ${r.border}` }, children: [
          "#",
          C
        ] }, C)),
        /* @__PURE__ */ o("span", { style: { marginLeft: "auto", display: "flex", gap: 6 }, children: [
          n.dislike_at && /* @__PURE__ */ o(N, { color: r.muted, children: [
            /* @__PURE__ */ t(Ae, { size: 11 }),
            e("不感兴趣", "Not interested")
          ] }),
          T && /* @__PURE__ */ o(N, { color: r.warn, children: [
            /* @__PURE__ */ t(Ie, { size: 11 }),
            e("有用", "Useful")
          ] }),
          z && /* @__PURE__ */ o(N, { color: r.ok, children: [
            /* @__PURE__ */ t(We, { size: 11 }),
            e("已读", "Read"),
            " ",
            G(n.read_at)
          ] })
        ] })
      ] }),
      /* @__PURE__ */ t("h3", { style: { margin: 0, color: r.strong, fontSize: 17, fontWeight: 680, lineHeight: 1.45 }, children: n.title }),
      n.takeaway && /* @__PURE__ */ t("p", { style: { margin: 0, fontSize: 15, lineHeight: 1.6, fontWeight: 600, color: i }, children: n.takeaway })
    ] }),
    (g.length > 0 || d.length > 0) && /* @__PURE__ */ o("div", { className: g.length && d.length ? "zpd-body" : void 0, style: { display: "grid", gap: 14 }, children: [
      g.length > 0 && /* @__PURE__ */ o("div", { children: [
        /* @__PURE__ */ t("div", { style: { ...y, fontWeight: 600, marginBottom: 4 }, children: e("对你是新的", "New to you") }),
        /* @__PURE__ */ t("ul", { style: { margin: 0, paddingLeft: 18, display: "grid", gap: 6, fontSize: 14, lineHeight: 1.65, color: r.strong }, children: g.map((C, b) => /* @__PURE__ */ t("li", { children: C }, b)) }),
        n.skipped && /* @__PURE__ */ t("div", { style: { ...y, marginTop: 6 }, children: n.skipped })
      ] }),
      d.length > 0 && /* @__PURE__ */ t("div", { style: { display: "grid", gap: 12, alignContent: "start" }, children: d })
    ] }),
    c && /* @__PURE__ */ t("div", { style: { padding: "10px 12px", borderRadius: 10, background: A(r.accent, 8), fontSize: 14, lineHeight: 1.6, color: r.strong }, children: n.check }),
    /* @__PURE__ */ o("footer", { style: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", paddingTop: 12, borderTop: `1px solid ${r.border}` }, children: [
      n.id && ["read", "useful", "dislike"].map((C) => {
        const b = At[C], _ = C === "read" ? z : C === "useful" ? T : !!n.dislike_at;
        return /* @__PURE__ */ o(
          I,
          {
            color: b.color,
            title: _ ? e(`取消${b.label}`, `Undo ${b.label}`) : b.hint,
            active: _,
            onClick: () => l(n.id, _ ? b.off : b.on),
            children: [
              b.icon,
              b.label
            ]
          },
          C
        );
      }),
      n.check && /* @__PURE__ */ o(
        "button",
        {
          type: "button",
          onClick: () => f((C) => !C),
          "aria-expanded": c,
          style: { display: "inline-flex", alignItems: "center", gap: 6, border: 0, background: "transparent", padding: "0 4px", cursor: "pointer", color: r.accent, fontSize: 13 },
          children: [
            /* @__PURE__ */ t(ut, { size: 14 }),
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
            style: { display: "inline-flex", alignItems: "center", gap: 5, color: r.muted, fontSize: 12.5, textDecoration: "none" },
            children: [
              /* @__PURE__ */ t(gt, { size: 13 }),
              e(`原文（可选${n.read_min ? `，约 ${n.read_min} 分钟` : ""}）`, `Source (optional${n.read_min ? `, about ${n.read_min} min` : ""})`)
            ]
          }
        ),
        /* @__PURE__ */ o(
          "button",
          {
            type: "button",
            onClick: () => h(n),
            style: { display: "inline-flex", alignItems: "center", gap: 6, border: `1px solid ${r.border}`, borderRadius: 9, height: 30, padding: "0 11px", background: "transparent", cursor: "pointer", color: r.accent, fontSize: 12.5 },
            children: [
              /* @__PURE__ */ t(yt, { size: 14 }),
              e("问这张卡", "Ask about this")
            ]
          }
        )
      ] })
    ] })
  ] });
}
function Wt(n) {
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
function je(n, s) {
  return [e(`【ZPD Daily 提问】请按 ${O}/scripts/CHAT_GUIDE.md 回答，深浅按 ${B}/profile.json 的画像。`, `[ZPD Daily question] Answer per ${O}/scripts/CHAT_GUIDE.md, with depth set by the profile in ${B}/profile.json.`), s ? Wt(s) : "", `${e("问题", "Question")}: ${n}`].filter(Boolean).join(`

`);
}
function Lt(n, s, l, h) {
  const { openChat: i } = lt(), c = ve(s);
  ce(() => {
    s && (c.current = s);
  }, [s]);
  const f = V(async () => {
    var z;
    if (c.current) return c.current;
    const g = await n.post("/api/chat/slots", { name: vt, title: St, agent: "kirocrew" }), w = (g == null ? void 0 : g.key) || (g == null ? void 0 : g.slot_key) || (g == null ? void 0 : g.name) || ((z = g == null ? void 0 : g.slot) == null ? void 0 : z.key) || "";
    if (!w) throw new Error(e("没有拿到会话 key", "No chat key returned"));
    return c.current = w, await n.post(we, { slot: w }).catch(() => {
    }), w;
  }, [n]);
  return { open: V(async (g) => {
    try {
      const w = await f();
      l ? i(g ? { slotKey: w, message: je("", g), autoSend: !1 } : { slotKey: w }) : (i({ slotKey: w, message: g ? `${Pe()}

${je("", g)}` : Pe(), autoSend: !g }), await n.post(we, { setup: w }).catch(() => {
      })), g && n.post(we, { asked: `问这张卡：${g.title}`, status: "opened", item_id: g.id || "" }).catch(() => {
      });
    } catch (w) {
      h(`${e("打开学习对话失败", "Could not open the learning chat")}: ${String((w == null ? void 0 : w.message) || w)}`);
    }
  }, [n, f, l, i, h]) };
}
function Rt({ value: n, onChange: s }) {
  const l = [
    { k: "today", label: e("今日", "Today"), icon: /* @__PURE__ */ t(xe, { size: 14 }) },
    { k: "history", label: e("历史", "History"), icon: /* @__PURE__ */ t(Be, { size: 14 }) },
    { k: "profile", label: e("我的画像", "My profile"), icon: /* @__PURE__ */ t(Ce, { size: 14 }) },
    { k: "settings", label: e("设置", "Settings"), icon: /* @__PURE__ */ t(_e, { size: 14 }) }
  ];
  return /* @__PURE__ */ t("div", { role: "tablist", style: { display: "inline-flex", gap: 4, padding: 4, borderRadius: 12, border: `1px solid ${r.border}` }, children: l.map((h) => /* @__PURE__ */ o(
    "button",
    {
      role: "tab",
      type: "button",
      "aria-selected": n === h.k,
      onClick: () => s(h.k),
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
        fontWeight: n === h.k ? 650 : 500,
        background: n === h.k ? A(r.accent, 16) : "transparent",
        color: n === h.k ? r.accent : r.text
      },
      children: [
        h.icon,
        h.label
      ]
    },
    h.k
  )) });
}
const Dt = () => [
  { k: "all", label: e("全部", "All") },
  { k: "useful", label: e("有用", "Useful") },
  { k: "read", label: e("已读", "Read") },
  { k: "unread", label: e("未读", "Unread") },
  { k: "dislike", label: e("不感兴趣", "Not interested") }
];
function Et({ h: n, labels: s, onMark: l, onAsk: h }) {
  var f;
  const [i, c] = k(!1);
  return /* @__PURE__ */ o("div", { style: { borderTop: `1px solid ${r.border}` }, children: [
    /* @__PURE__ */ o(
      "button",
      {
        type: "button",
        onClick: () => c((m) => !m),
        "aria-expanded": i,
        style: { display: "flex", flexWrap: "wrap", width: "100%", gap: "6px 10px", alignItems: "center", padding: "9px 2px", border: 0, background: "transparent", cursor: "pointer", color: r.text, textAlign: "left", fontSize: 13.5 },
        children: [
          /* @__PURE__ */ t("span", { style: { width: 8, height: 8, borderRadius: 99, flexShrink: 0, background: ke[n.area] || r.muted }, title: (f = s[n.area]) == null ? void 0 : f.label }),
          /* @__PURE__ */ o("span", { style: { flex: "1 1 260px", minWidth: 0 }, children: [
            /* @__PURE__ */ t("span", { style: { color: r.strong, fontWeight: 600 }, children: n.title }),
            n.takeaway && /* @__PURE__ */ t("span", { style: { ...y, display: "block" }, children: n.takeaway })
          ] }),
          /* @__PURE__ */ o("span", { style: { display: "flex", gap: 6, flexShrink: 0, alignItems: "center", marginLeft: "auto" }, children: [
            n.dislike_at && /* @__PURE__ */ o(N, { color: r.muted, children: [
              /* @__PURE__ */ t(Ae, { size: 11 }),
              e("不感兴趣", "Not interested")
            ] }),
            n.useful_at && /* @__PURE__ */ o(N, { color: r.warn, children: [
              /* @__PURE__ */ t(Ie, { size: 11 }),
              e("有用", "Useful")
            ] }),
            n.read_at ? /* @__PURE__ */ o(N, { color: r.ok, children: [
              /* @__PURE__ */ t(We, { size: 11 }),
              e("已读", "Read"),
              " ",
              G(n.read_at)
            ] }) : /* @__PURE__ */ t("span", { style: y, children: e("未读", "Unread") }),
            /* @__PURE__ */ t(Ge, { size: 15, color: r.muted, style: { transform: i ? "rotate(180deg)" : void 0, transition: "transform .15s" } })
          ] })
        ]
      }
    ),
    i && /* @__PURE__ */ t("div", { style: { padding: "4px 0 14px" }, children: /* @__PURE__ */ t(ze, { it: n, labels: s, onMark: l, onAsk: h }) })
  ] });
}
function Nt({ items: n, labels: s, onMark: l, onAsk: h }) {
  const [i, c] = k("all");
  if (!n.length) return /* @__PURE__ */ t("p", { style: y, children: e("还没有历史记录。", "No history yet.") });
  const f = (d) => i === "all" || (i === "useful" ? !!d.useful_at : i === "read" ? !!d.read_at : i === "dislike" ? !!d.dislike_at : !d.read_at), m = n.filter(f), g = {};
  m.forEach((d) => {
    (g[d.date] = g[d.date] || []).push(d);
  });
  const w = n.filter((d) => d.read_at).length, z = n.filter((d) => d.useful_at).length, T = n.filter((d) => d.dislike_at).length;
  return /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }, children: [
      Dt().map((d) => /* @__PURE__ */ t(I, { color: r.accent, title: d.label, active: i === d.k, onClick: () => c(d.k), children: d.label }, d.k)),
      /* @__PURE__ */ t("span", { style: { ...y, marginLeft: "auto" }, children: e(`共 ${n.length} 张，已读 ${w}，有用 ${z}，不感兴趣 ${T}。点一行展开整张卡片。`, `${n.length} cards, ${w} read, ${z} useful, ${T} not interested. Click a row to open the full card.`) })
    ] }),
    !m.length && /* @__PURE__ */ t("p", { style: y, children: e("没有符合的卡片。", "No matching cards.") }),
    Object.entries(g).map(([d, v]) => /* @__PURE__ */ o("section", { style: P, children: [
      /* @__PURE__ */ o("h3", { style: { margin: "0 0 6px", fontSize: 14.5, color: r.strong }, children: [
        Ye(d),
        /* @__PURE__ */ t("span", { style: { ...y, marginLeft: 8, fontWeight: 400 }, children: e(`${v.length} 张`, `${v.length} cards`) })
      ] }),
      v.map((C) => /* @__PURE__ */ t(Et, { h: C, labels: s, onMark: l, onAsk: h }, C.id))
    ] }, d))
  ] });
}
function $e({ title: n, hint: s, color: l, items: h, labels: i }) {
  return /* @__PURE__ */ o("section", { style: { ...P, borderTop: `3px solid ${l}` }, children: [
    /* @__PURE__ */ o("header", { style: { display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }, children: [
      /* @__PURE__ */ t("h3", { style: { margin: 0, fontSize: 15.5, color: r.strong }, children: n }),
      /* @__PURE__ */ t("span", { style: { ...y, marginLeft: "auto" }, children: e(`${h.length} 项`, `${h.length} items`) })
    ] }),
    /* @__PURE__ */ t("p", { style: { ...y, margin: "0 0 8px" }, children: s }),
    h.map((c) => {
      var f;
      return /* @__PURE__ */ o("details", { style: { padding: "7px 0", borderTop: `1px solid ${r.border}` }, children: [
        /* @__PURE__ */ o("summary", { style: { cursor: "pointer", fontSize: 13.5, lineHeight: 1.55, color: r.text, listStyle: "none" }, children: [
          c.area && /* @__PURE__ */ t("span", { style: { display: "inline-block", width: 8, height: 8, borderRadius: 99, marginRight: 8, background: ke[c.area] || r.muted }, title: (f = i[c.area]) == null ? void 0 : f.label }),
          c.topic,
          c.progress ? /* @__PURE__ */ t("span", { style: { ...y, marginLeft: 6 }, children: e(`已读 ${c.progress} 次`, `read ${c.progress}×`) }) : null
        ] }),
        /* @__PURE__ */ t("ul", { style: { ...y, margin: "6px 0 0", paddingLeft: 18 }, children: (c.evidence || []).map((m, g) => /* @__PURE__ */ t("li", { children: m }, g)) })
      ] }, c.id);
    })
  ] });
}
const de = [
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
], He = (n, s) => Math.floor(n * s + 0.5);
function Ue(n, s) {
  const l = de[n], h = He(l.explore, s), i = s - h, c = He(l.fresh, s);
  return e(
    `每批 ${s} 张：本职 ${i} 张、探索 ${h} 张${c ? `，至少 ${c} 张是画像里没有的新主题` : "，接着讲你正在学和标了「有用」的主题"}`,
    `${s} per batch: ${i} core, ${h} explore${c ? `, at least ${c} on topics new to your profile` : ", continuing what you are learning and marked useful"}`
  );
}
const be = [
  ["mon", "一", "Mo"],
  ["tue", "二", "Tu"],
  ["wed", "三", "We"],
  ["thu", "四", "Th"],
  ["fri", "五", "Fr"],
  ["sat", "六", "Sa"],
  ["sun", "日", "Su"]
], Pt = { mon: "MON", tue: "TUE", wed: "WED", thu: "THU", fri: "FRI", sat: "SAT", sun: "SUN" };
function Mt(n, s) {
  const [l, h] = s.split(":").map((c) => parseInt(c, 10)), i = n.length === 7 ? "*" : be.filter(([c]) => n.includes(c)).map(([c]) => Pt[c]).join(",");
  return `${h} ${l} * * ${i}`;
}
function Oe() {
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
  border: `1px solid ${r.border}`,
  padding: "8px 10px",
  fontSize: 13.5,
  lineHeight: 1.5,
  background: "transparent",
  color: r.text,
  fontFamily: "inherit"
};
function jt(n) {
  const [s, l] = k(null), [h, i] = k(""), c = V(async () => {
    try {
      const d = await n.get(Se), v = (d == null ? void 0 : d.jobs) || [];
      l(v.find((C) => C.name === _t) || v.find((C) => C.app === "zpd-daily") || null), i("");
    } catch (d) {
      i(String((d == null ? void 0 : d.message) || d));
    }
  }, [n]);
  ce(() => {
    c();
  }, [c]);
  const [f, m] = k(!1), g = f || !!(s != null && s.is_running), w = ve(null), z = ve(!1);
  ce(() => {
    var v;
    if (g ? z.current = !0 : z.current && (z.current = !1, (v = w.current) == null || v.call(w)), !g) return;
    const d = setInterval(c, 1e4);
    return () => clearInterval(d);
  }, [g, c]);
  const T = V(async (d) => {
    if (!s) throw new Error(h || e("没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。", "This app's scheduled job was not found. Approve the new permissions on the app's detail page, then try again."));
    m(!0);
    try {
      await n.post(`${Se}/${encodeURIComponent(s.id)}/run`, {}), w.current = d || null, setTimeout(async () => {
        await c(), m(!1);
      }, 4e3);
    } catch (v) {
      throw m(!1), v;
    }
  }, [n, s, h, c]);
  return { job: s, err: h, reload: c, running: g, run: T };
}
function F({ icon: n, title: s, hint: l, children: h }) {
  return /* @__PURE__ */ o("section", { style: { ...P, display: "grid", gap: 12 }, children: [
    /* @__PURE__ */ o("header", { style: { display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ t("span", { style: { alignSelf: "center", display: "grid", color: r.accent }, children: n }),
      /* @__PURE__ */ t("h3", { style: { margin: 0, fontSize: 15.5, color: r.strong }, children: s }),
      l && /* @__PURE__ */ t("span", { style: y, children: l })
    ] }),
    h
  ] });
}
function Ht({ api: n, cron: s, settings: l, onSaved: h, notify: i }) {
  var De;
  const c = (l == null ? void 0 : l.schedule) || {}, [f, m] = k((l == null ? void 0 : l.explore_level) ?? 3), [g, w] = k((l == null ? void 0 : l.cards) ?? 3), [z, T] = k((l == null ? void 0 : l.language) || "auto"), [d, v] = k((l == null ? void 0 : l.classic) ?? 1), [C, b] = k((l == null ? void 0 : l.pause_when_unread) ?? !0), [_, j] = k((l == null ? void 0 : l.tags) || []), [Y, q] = k(""), [H, ee] = k(c.days || be.map(([a]) => a)), [L, J] = k(c.time || "07:00"), [pe, K] = k((l == null ? void 0 : l.name) || ""), [te, he] = k((l == null ? void 0 : l.role) || ""), [ne, re] = k((l == null ? void 0 : l.curious) || ""), [ae, ue] = k((l == null ? void 0 : l.style) || ""), [le, ge] = k((l == null ? void 0 : l.notes_dir) || ""), [ie, ye] = k(((l == null ? void 0 : l.search_terms) || []).join("，")), [oe, fe] = k(((l == null ? void 0 : l.areas) || []).map((a) => `${a.label}：${(a.keywords || []).join("，")}`).join(`
`)), [D, Z] = k(""), Q = (a) => a.split(/[,，、;；]/).map((u) => u.trim()).filter(Boolean), p = async (a, u) => {
    Z(a);
    try {
      const $ = await n.post(zt, u);
      if ($ && $.ok === !1) throw new Error($.error || e("保存失败", "Save failed"));
      return h(), !0;
    } catch ($) {
      return i(`${e("保存失败", "Save failed")}: ${String(($ == null ? void 0 : $.message) || $)}`), !1;
    } finally {
      Z("");
    }
  }, R = async (a) => {
    m(a), await p("level", { explore_level: a }) && i(e(`探索档位改为 ${a}：${de[a].label}。下一次推荐开始生效。`, `Exploration set to ${a}: ${de[a].label}. Applies from the next batch.`));
  }, E = async (a, u = []) => {
    const $ = _;
    j(a), await p("tags", { tags: a.filter((U) => U.by === "user").map((U) => ({ name: U.name, kind: U.kind })), drop_agent_tags: u }) || j($);
  }, W = (a) => {
    const u = Q(Y).slice(0, 10);
    if (!u.length) return;
    const $ = new Set(u.map((x) => x.toLowerCase()));
    E([..._.filter((x) => !$.has(String(x.name).toLowerCase())), ...u.map((x) => ({ name: x, kind: a, by: "user" }))]), q("");
  }, S = (a) => E(_.filter((u) => u !== a), a.by === "user" ? [] : [a.name]), qe = (a) => E(_.map((u) => u === a ? { name: a.name, kind: a.kind, by: "user" } : u)), Je = async (a) => {
    v(a), await p("classic", { classic: a }) && i(e(`每批至少 ${a} 张经典理论。下一批开始生效。`, `At least ${a} classic theory card(s) per batch from the next batch.`));
  }, Qe = async (a) => {
    T(a), await p("lang", { language: a });
  }, Xe = async (a) => {
    w(a), await p("cards", { cards: a }) && i(e(`每批改为 ${a} 张。下一批开始生效。`, `${a} cards per batch from the next batch.`));
  }, Ve = async () => {
    if (!H.length) {
      i(e("至少选一天", "Pick at least one day"));
      return;
    }
    Z("schedule");
    const a = Oe();
    try {
      if (!s.job) throw new Error(e("没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。", "This app's scheduled job was not found. Approve the new permissions on the app's detail page, then try again."));
      await n.patch(`${Se}/${encodeURIComponent(s.job.id)}`, { cron: Mt(H, L), timezone: a }), await p("schedule", { schedule: { days: H, time: L, timezone: a, job_id: s.job.id } }), await s.reload(), i(e("定时已更新", "Schedule updated"));
    } catch (u) {
      i(`${e("定时更新失败", "Schedule update failed")}: ${String((u == null ? void 0 : u.message) || u)}`);
    } finally {
      Z("");
    }
  }, et = async () => {
    try {
      await n.post("/apps/zpd-daily/api/force", {}), await s.run(h), i(e("已开始生成，完成后新卡片会出现在「今日」", "Generating. New cards will appear in Today when done."));
    } catch (a) {
      i(`${e("启动失败", "Could not start")}: ${String((a == null ? void 0 : a.message) || a)}`);
    }
  }, tt = async () => {
    const a = oe.split(`
`).map((u) => u.trim()).filter(Boolean).map((u, $) => {
      const [x, U = ""] = u.split(/[:：]/);
      return { key: (x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `area${$ + 1}`).slice(0, 24), label: x.trim(), keywords: Q(U) };
    });
    await p("profile", { name: pe, role: te, curious: ne, style: ae, notes_dir: le, search_terms: Q(ie), areas: a }) && i(e("已保存。画像会在下一次定时运行时按这些信息更新。", "Saved. Your profile will be updated from this on the next run."));
  }, Re = (De = s.job) != null && De.next_run_ts ? G(new Date(s.job.next_run_ts * 1e3).toISOString()) : "";
  return /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ o(F, { icon: /* @__PURE__ */ t(Te, { size: 16 }), title: e("探索与利用", "Explore vs. exploit"), hint: e("像强化学习一样：利用是接着讲你在学的，探索是带你去没去过的地方。", "As in reinforcement learning: exploit builds on what you are learning; explore takes you somewhere new."), children: [
      /* @__PURE__ */ t("div", { style: { display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 8 }, role: "radiogroup", "aria-label": e("探索档位", "Exploration level"), children: de.map((a) => {
        const u = a.n === f;
        return /* @__PURE__ */ o(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": u,
            onClick: () => R(a.n),
            disabled: !!D,
            style: {
              display: "grid",
              gap: 4,
              padding: "10px 8px",
              borderRadius: 12,
              cursor: "pointer",
              textAlign: "center",
              border: `1px solid ${u ? r.accent : r.border}`,
              background: u ? A(r.accent, 16) : "transparent",
              color: u ? r.accent : r.text
            },
            children: [
              /* @__PURE__ */ t("span", { style: { fontSize: 20, fontWeight: 750 }, children: a.n }),
              /* @__PURE__ */ t("span", { style: { fontSize: 12, fontWeight: 600 }, children: a.label })
            ]
          },
          a.n
        );
      }) }),
      /* @__PURE__ */ o("div", { style: { display: "flex", justifyContent: "space-between", ...y }, children: [
        /* @__PURE__ */ t("span", { children: e("← 利用（exploitation）", "← Exploitation") }),
        /* @__PURE__ */ t("span", { children: e("探索（exploration）→", "Exploration →") })
      ] }),
      /* @__PURE__ */ t("p", { style: { margin: 0, fontSize: 14, color: r.strong }, children: e(`当前 ${f} 档：${Ue(f, g)}。默认 3 档。`, `Level ${f}: ${Ue(f, g)}. Default is 3.`) })
    ] }),
    /* @__PURE__ */ o(F, { icon: /* @__PURE__ */ t(Ke, { size: 16 }), title: e("兴趣标签", "Interest tags"), hint: e("选题按这些标签走：「不感兴趣」的主题和学科一律不推。AI 也会按你的反馈和 Kiro Crew 历史自动打标签，你可以留下或删掉；你自己打的 AI 不会改。", "Topics follow these tags: Not interested topics and fields are never pushed. The AI also tags from your feedback and Kiro Crew history; keep or remove them. The AI never changes your own tags."), children: [
      ["like", "avoid"].map((a) => {
        const u = _.filter((x) => x.kind === a), $ = a === "like" ? r.ok : r.muted;
        return /* @__PURE__ */ o("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }, children: [
          /* @__PURE__ */ t("span", { style: { ...y, width: 78, flexShrink: 0 }, children: a === "like" ? e("感兴趣", "Interested") : e("不感兴趣", "Not interested") }),
          !u.length && /* @__PURE__ */ t("span", { style: y, children: e("（还没有）", "(none yet)") }),
          u.map((x) => /* @__PURE__ */ o(
            "span",
            {
              title: x.by === "user" ? e("你打的标签", "Your tag") : `${e("AI 打的标签", "AI tag")}${x.evidence ? `：${x.evidence}` : ""}`,
              style: {
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                height: 28,
                padding: "0 6px 0 10px",
                borderRadius: 999,
                fontSize: 13,
                color: $,
                background: A($, 12),
                border: `1px ${x.by === "user" ? "solid" : "dashed"} ${A($, 60)}`
              },
              children: [
                x.name,
                x.by !== "user" && /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    onClick: () => qe(x),
                    title: e("留下，改成我的标签", "Keep as my tag"),
                    disabled: !!D,
                    style: { border: 0, background: "transparent", cursor: "pointer", color: $, fontSize: 11, fontWeight: 700, padding: "0 2px" },
                    children: "AI ✓"
                  }
                ),
                /* @__PURE__ */ t(
                  "button",
                  {
                    type: "button",
                    onClick: () => S(x),
                    "aria-label": e(`删掉 ${x.name}`, `Remove ${x.name}`),
                    disabled: !!D,
                    style: { border: 0, background: "transparent", cursor: "pointer", color: $, display: "grid", placeItems: "center", padding: 2 },
                    children: /* @__PURE__ */ t(ft, { size: 12 })
                  }
                )
              ]
            },
            x.name
          ))
        ] }, a);
      }),
      /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }, children: [
        /* @__PURE__ */ t(
          "input",
          {
            style: { ...M, flex: "1 1 220px", width: "auto" },
            value: Y,
            onChange: (a) => q(a.target.value),
            placeholder: e("输入标签，逗号分隔，例如：产品策略，认知科学", "Type tags, comma-separated, e.g. product strategy, cognitive science"),
            onKeyDown: (a) => {
              a.key === "Enter" && (a.preventDefault(), W("like"));
            }
          }
        ),
        /* @__PURE__ */ t(I, { color: r.ok, title: e("加到感兴趣", "Add to interested"), onClick: () => W("like"), children: e("加到感兴趣", "Add to interested") }),
        /* @__PURE__ */ t(I, { color: r.muted, title: e("加到不感兴趣", "Add to not interested"), onClick: () => W("avoid"), children: e("加到不感兴趣", "Add to not interested") })
      ] }),
      /* @__PURE__ */ t("p", { style: { ...y, margin: 0 }, children: e("实线是你打的，虚线是 AI 打的。点「AI ✓」留下并改成你的标签。", 'Solid: yours. Dashed: AI. Press "AI ✓" to keep one as your own.') })
    ] }),
    /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", alignItems: "stretch" }, children: [
      /* @__PURE__ */ o(F, { icon: /* @__PURE__ */ t(Ce, { size: 16 }), title: e("每批几张", "Cards per batch"), hint: e("定时推送和「再来一批」都按这个数生成。默认 3 张。", "Used by scheduled runs and More. Default is 3."), children: [
        /* @__PURE__ */ t("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, role: "radiogroup", "aria-label": e("每批条数", "Cards per batch"), children: [1, 2, 3, 4, 5, 6, 7, 8].map((a) => {
          const u = a === g;
          return /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": u,
              onClick: () => Xe(a),
              disabled: !!D,
              style: {
                width: 44,
                height: 36,
                borderRadius: 10,
                cursor: "pointer",
                fontSize: 14.5,
                fontWeight: u ? 700 : 500,
                border: `1px solid ${u ? r.accent : r.border}`,
                background: u ? A(r.accent, 16) : "transparent",
                color: u ? r.accent : r.text
              },
              children: a
            },
            a
          );
        }) }),
        /* @__PURE__ */ t("p", { style: { ...y, margin: 0 }, children: e("张数越多，每次生成越久。一批 5 张以上通常要 10 分钟以上。", "More cards take longer. 5 or more usually take over 10 minutes.") }),
        /* @__PURE__ */ o("label", { style: { display: "flex", gap: 8, alignItems: "center", fontSize: 13.5, color: r.strong, cursor: "pointer" }, children: [
          /* @__PURE__ */ t(
            "input",
            {
              type: "checkbox",
              checked: C,
              disabled: !!D,
              onChange: async (a) => {
                const u = a.target.checked;
                b(u), await p("pause", { pause_when_unread: u }) || b(!u);
              }
            }
          ),
          e("没读的卡片够一批时，定时任务先不生成新的（「再来一批」不受影响）", "Skip scheduled runs while a batch worth of cards is unread (More still works)")
        ] })
      ] }),
      /* @__PURE__ */ t(F, { icon: /* @__PURE__ */ t(mt, { size: 16 }), title: e("经典理论", "Classic theories"), hint: e("每批至少几张其他学科的经典理论，算在探索卡片里。默认 1 张。", "Classic theories from other fields per batch; they count as exploration cards. Default is 1."), children: /* @__PURE__ */ t("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, role: "radiogroup", "aria-label": e("经典理论", "Classic theories"), children: [0, 1, 2, 3].map((a) => {
        const u = a === d;
        return /* @__PURE__ */ t(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": u,
            onClick: () => Je(a),
            disabled: !!D,
            style: {
              width: 44,
              height: 36,
              borderRadius: 10,
              cursor: "pointer",
              fontSize: 14.5,
              fontWeight: u ? 700 : 500,
              border: `1px solid ${u ? r.accent : r.border}`,
              background: u ? A(r.accent, 16) : "transparent",
              color: u ? r.accent : r.text
            },
            children: a
          },
          a
        );
      }) }) })
    ] }),
    /* @__PURE__ */ o(F, { icon: /* @__PURE__ */ t(xt, { size: 16 }), title: e("什么时候推送", "When to deliver"), hint: Re ? `${e("下次运行", "Next run")}: ${Re}` : s.job ? "" : s.err ? `${e("读不到定时任务", "Cannot read the scheduled job")}: ${s.err}` : e("正在读取定时任务…", "Reading the scheduled job…"), children: [
      /* @__PURE__ */ o("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }, children: [
        /* @__PURE__ */ t("span", { style: { ...y, marginRight: 4 }, children: e("每周", "Every") }),
        be.map(([a, u, $]) => {
          const x = H.includes(a);
          return /* @__PURE__ */ t(
            "button",
            {
              type: "button",
              "aria-pressed": x,
              onClick: () => ee(x ? H.filter((U) => U !== a) : [...H, a]),
              style: {
                width: 36,
                height: 32,
                borderRadius: 9,
                cursor: "pointer",
                fontSize: 13.5,
                fontWeight: x ? 650 : 500,
                border: `1px solid ${x ? r.accent : r.border}`,
                background: x ? A(r.accent, 16) : "transparent",
                color: x ? r.accent : r.text
              },
              children: e(u, $)
            },
            a
          );
        }),
        /* @__PURE__ */ t(I, { color: r.muted, title: e("每天", "Daily"), onClick: () => ee(be.map(([a]) => a)), children: e("每天", "Daily") }),
        /* @__PURE__ */ t(I, { color: r.muted, title: e("工作日", "Weekdays"), onClick: () => ee(["mon", "tue", "wed", "thu", "fri"]), children: e("工作日", "Weekdays") }),
        /* @__PURE__ */ t(
          "input",
          {
            type: "time",
            value: L,
            onChange: (a) => J(a.target.value),
            "aria-label": e("时间", "Time"),
            style: { ...M, width: 120, marginLeft: 8 }
          }
        ),
        /* @__PURE__ */ t("span", { style: y, children: Oe() })
      ] }),
      /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ o(I, { color: r.accent, title: e("保存定时", "Save schedule"), onClick: Ve, active: D === "schedule", children: [
          /* @__PURE__ */ t(Ne, { size: 14 }),
          e("保存定时", "Save schedule")
        ] }),
        /* @__PURE__ */ o(I, { color: r.ok, title: e("现在就生成一次", "Generate now"), onClick: et, active: s.running, children: [
          s.running ? /* @__PURE__ */ t(me, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ t(bt, { size: 14 }),
          s.running ? e("正在生成…", "Generating…") : e("现在生成一次", "Generate now")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ o(F, { icon: /* @__PURE__ */ t(Ce, { size: 16 }), title: e("关于你", "About you"), hint: e(
      `都可以不填：定时 agent 每次运行都会按 Kiro Crew 的 memory、过往对话、你的阅读记录和学习对话自动更新这里，改动记在「我的画像」的更新记录里。${l != null && l.agent_edited_at ? `上次由 agent 更新：${G(l.agent_edited_at)}。` : ""}你手动改过的字段，agent 14 天内不动。`,
      `All optional: on every run the agent updates this from your Kiro Crew memory, past chats, reading history and the learning chat; each change is logged under My profile.${l != null && l.agent_edited_at ? ` Last updated by the agent: ${G(l.agent_edited_at)}.` : ""} Fields you edit by hand are left alone for 14 days.`
    ), children: [
      /* @__PURE__ */ o("div", { style: { display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }, children: [
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...y }, children: [
          e("称呼", "Name"),
          /* @__PURE__ */ t("input", { style: M, value: pe, onChange: (a) => K(a.target.value), placeholder: e("例如：小林", "e.g. Alex") })
        ] }),
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...y }, children: [
          e("你的笔记或周报目录（可选，本机路径）", "Notes or weekly-report folder (optional, local path)"),
          /* @__PURE__ */ t("input", { style: M, value: le, onChange: (a) => ge(a.target.value), placeholder: e("例如：~/notes/weekly", "e.g. ~/notes/weekly") })
        ] })
      ] }),
      /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...y }, children: [
        e("你的工作（一两句）", "Your work (a sentence or two)"),
        /* @__PURE__ */ t("textarea", { style: M, rows: 2, value: te, onChange: (a) => he(a.target.value), placeholder: e("例如：后端工程师，负责支付系统，最近在做服务拆分", "e.g. Backend engineer on a payments system, splitting it into services") })
      ] }),
      /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...y }, children: [
        e("表达偏好（卡片和学习对话都按这个写；留空时 agent 按你平时的说法总结）", "Writing style (cards and the chat follow it; left empty, the agent infers it from how you write)"),
        /* @__PURE__ */ t("input", { style: M, value: ae, onChange: (a) => ue(a.target.value), placeholder: e("例如：中文，技术词保留英文，句子短", "e.g. English, plain words, short sentences") })
      ] }),
      /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...y }, children: [
        e("本职领域（一行一个，格式「名称：关键词，关键词」）", 'Work areas (one per line, "Name: keyword, keyword")'),
        /* @__PURE__ */ t("textarea", { style: M, rows: 4, value: oe, onChange: (a) => fe(a.target.value), placeholder: e(`支付系统：payment，清结算，对账
微服务：service mesh，gRPC，拆分`, `Payments: payment, settlement, reconciliation
Microservices: service mesh, gRPC`) })
      ] }),
      /* @__PURE__ */ o("div", { style: { display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }, children: [
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...y }, children: [
          e("想去的方向", "Where you want to go"),
          /* @__PURE__ */ t("input", { style: M, value: ne, onChange: (a) => re(a.target.value), placeholder: e("例如：认知科学、组织设计、经济学", "e.g. cognitive science, org design, economics") })
        ] }),
        /* @__PURE__ */ o("label", { style: { display: "grid", gap: 4, ...y }, children: [
          e("新闻搜索词（逗号分隔）", "News search terms (comma-separated)"),
          /* @__PURE__ */ t("input", { style: M, value: ie, onChange: (a) => ye(a.target.value), placeholder: e("例如：OpenAI，Kubernetes", "e.g. OpenAI, Kubernetes") })
        ] })
      ] }),
      /* @__PURE__ */ t("div", { children: /* @__PURE__ */ o(I, { color: r.accent, title: e("保存", "Save"), onClick: tt, active: D === "profile", children: [
        /* @__PURE__ */ t(Ne, { size: 14 }),
        e("保存", "Save")
      ] }) })
    ] }),
    /* @__PURE__ */ t(F, { icon: /* @__PURE__ */ t(_e, { size: 16 }), title: e("语言", "Language"), hint: e("界面语言。「自动」跟随 Kiro Crew 的界面语言。卡片和学习对话的语言按「关于你」里的表达偏好。", "App language. Auto follows the Kiro Crew UI language. Cards and the chat follow the writing style under About you."), children: /* @__PURE__ */ t("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, role: "radiogroup", "aria-label": e("语言", "Language"), children: [["auto", e("自动", "Auto")], ["zh", "中文"], ["en", "English"]].map(([a, u]) => {
      const $ = a === z;
      return /* @__PURE__ */ t(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": $,
          onClick: () => Qe(a),
          disabled: !!D,
          style: {
            height: 34,
            padding: "0 14px",
            borderRadius: 10,
            cursor: "pointer",
            fontSize: 13.5,
            fontWeight: $ ? 650 : 500,
            border: `1px solid ${$ ? r.accent : r.border}`,
            background: $ ? A(r.accent, 16) : "transparent",
            color: $ ? r.accent : r.text
          },
          children: u
        },
        a
      );
    }) }) })
  ] });
}
function Ut({ log: n }) {
  return /* @__PURE__ */ o("section", { style: P, children: [
    /* @__PURE__ */ o("header", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }, children: [
      /* @__PURE__ */ t(kt, { size: 15, color: r.accent }),
      /* @__PURE__ */ t("h3", { style: { margin: 0, fontSize: 15.5, color: r.strong }, children: e("画像更新记录", "Profile updates") }),
      /* @__PURE__ */ t("span", { style: { ...y, marginLeft: "auto" }, children: e("每次定时运行时，agent 按 Kiro Crew 历史、阅读记录和学习对话更新", "Updated by the agent on each run, from your Kiro Crew history, reading and the chat") })
    ] }),
    !n.length && /* @__PURE__ */ t("p", { style: { ...y, margin: 0 }, children: e("还没有更新记录。下一次运行会写下第一条。", "No updates yet. The next run will write the first one.") }),
    n.map((s, l) => /* @__PURE__ */ o("details", { open: l === 0, style: { padding: "8px 0", borderTop: `1px solid ${r.border}` }, children: [
      /* @__PURE__ */ o("summary", { style: { cursor: "pointer", fontSize: 13.5, lineHeight: 1.55, color: r.text, listStyle: "none" }, children: [
        /* @__PURE__ */ t("span", { style: { ...y, marginRight: 8 }, children: G(s.at) }),
        s.summary,
        /* @__PURE__ */ t("span", { style: { ...y, marginLeft: 6 }, children: e(`${(s.changes || []).length} 处变化`, `${(s.changes || []).length} changes`) })
      ] }),
      (s.changes || []).length > 0 && /* @__PURE__ */ t("ul", { style: { ...y, margin: "6px 0 0", paddingLeft: 18 }, children: s.changes.map((h, i) => /* @__PURE__ */ t("li", { children: h }, i)) })
    ] }, l))
  ] });
}
function Ot({ history: n }) {
  const s = new Date(Date.now() - 5184e6).toISOString().slice(0, 10), l = {};
  let h = 0;
  for (const f of n)
    if (!((f.date || "") < s || !(f.tags || []).length)) {
      h += 1;
      for (const m of f.tags) {
        const g = l[m] = l[m] || [0, 0, 0, 0];
        g[0] += 1, g[1] += f.read_at ? 1 : 0, g[2] += f.useful_at ? 1 : 0, g[3] += f.dislike_at ? 1 : 0;
      }
    }
  const i = Object.entries(l).sort((f, m) => m[1][0] - f[1][0]).slice(0, 20), c = Math.max(1, ...i.map(([, f]) => f[0]));
  return /* @__PURE__ */ o("section", { style: P, children: [
    /* @__PURE__ */ o("header", { style: { display: "flex", alignItems: "baseline", gap: 8, marginBottom: 8, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ t("h3", { style: { margin: 0, fontSize: 15.5, color: r.strong }, children: e("标签统计", "Tag stats") }),
      /* @__PURE__ */ t("span", { style: y, children: e(`最近 60 天 ${h} 张带标签的卡片。条长是推送次数，绿色是有用，灰色是不感兴趣。agent 按它决定接着讲哪些、去探索哪些。`, `${h} tagged cards in 60 days. Bar = times pushed; green = useful, grey = not interested. The agent uses this to decide what to deepen and where to explore.`) })
    ] }),
    !i.length && /* @__PURE__ */ t("p", { style: { ...y, margin: 0 }, children: e("还没有带标签的卡片。下一批开始会有。", "No tagged cards yet. They start with the next batch.") }),
    /* @__PURE__ */ t("div", { style: { display: "grid", gap: 6 }, children: i.map(([f, m]) => /* @__PURE__ */ o("div", { style: { display: "grid", gridTemplateColumns: "minmax(70px, 160px) 1fr auto", gap: 10, alignItems: "center", fontSize: 13 }, children: [
      /* @__PURE__ */ o("span", { style: { color: r.strong, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: [
        "#",
        f
      ] }),
      /* @__PURE__ */ o("div", { style: { height: 10, borderRadius: 99, background: A(r.accent, 10), width: `${m[0] / c * 100}%`, minWidth: 12, display: "flex", overflow: "hidden" }, children: [
        /* @__PURE__ */ t("span", { style: { width: `${m[2] / m[0] * 100}%`, background: r.ok } }),
        /* @__PURE__ */ t("span", { style: { flex: 1 } }),
        /* @__PURE__ */ t("span", { style: { width: `${m[3] / m[0] * 100}%`, background: r.muted } })
      ] }),
      /* @__PURE__ */ t("span", { style: { ...y, whiteSpace: "nowrap" }, children: e(`${m[0]} 推送 · ${m[1]} 已读 · ${m[2]} 有用 · ${m[3]} 不感兴趣`, `${m[0]} · ${m[1]} read · ${m[2]} useful · ${m[3]} no`) })
    ] }, f)) })
  ] });
}
function Bt({ p: n, log: s, level: l, history: h }) {
  var c;
  if (!n) return /* @__PURE__ */ t("p", { style: y, children: e("画像还没有生成。点「再来一批」，agent 会从 Kiro Crew 的历史自动建立。", "No profile yet. Press More and the agent builds it from your Kiro Crew history.") });
  const i = n.areas || {};
  return /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ o("div", { style: { ...P, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }, children: [
      /* @__PURE__ */ t("span", { style: { ...y, marginRight: 4 }, children: e("探索档位", "Exploration") }),
      /* @__PURE__ */ o(N, { color: r.accent, children: [
        /* @__PURE__ */ t(Te, { size: 12 }),
        l,
        " / 5 · ",
        (c = de[l]) == null ? void 0 : c.label
      ] }),
      /* @__PURE__ */ t("span", { style: { ...y, marginRight: 12 }, children: e("（在「设置」里调）", "(change it in Settings)") }),
      /* @__PURE__ */ t("span", { style: { ...y, marginRight: 4 }, children: e("领域", "Areas") }),
      Object.entries(i).map(([f, m]) => /* @__PURE__ */ o(N, { color: ke[f] || r.muted, children: [
        m.explore ? e("探索 · ", "Explore · ") : "",
        m.label
      ] }, f))
    ] }),
    /* @__PURE__ */ t(Ot, { history: h }),
    /* @__PURE__ */ t(Ut, { log: s }),
    /* @__PURE__ */ o("div", { style: { display: "grid", gap: 14, alignItems: "start", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }, children: [
      /* @__PURE__ */ t($e, { title: e("已掌握", "Mastered"), hint: e("做得好的事。卡片从这里搭桥，不再推。", "What you do well. Cards build from here and do not repeat it."), color: r.ok, items: n.mastered || [], labels: i }),
      /* @__PURE__ */ t($e, { title: e("正在学", "Learning"), hint: e("最近在问、刚开始做的事。利用卡片主要从这里出。", "What you are asking about or starting. Exploit cards come from here."), color: r.accent, items: n.learning || [], labels: i }),
      /* @__PURE__ */ t($e, { title: e("太远", "Too far"), hint: e("眼下用不上，暂时不推。", "Not useful yet; skipped for now."), color: r.muted, items: n.far || [], labels: i })
    ] })
  ] });
}
function qt() {
  var ae, ue, le, ge, ie, ye, oe, fe, D, Z, Q;
  const n = rt(), s = at();
  try {
    (ae = X.useLanguageGeneration) == null || ae.call(X);
  } catch {
  }
  const [l, h] = k("today"), [i, c] = k(null), [f, m] = k(""), [g, w] = k(!1), [z, T] = k(null), d = jt(n), v = V(async () => {
    var p, R, E, W;
    w(!0);
    try {
      const S = await n.get(wt);
      O = ((p = S == null ? void 0 : S.paths) == null ? void 0 : p.app_root) || O, Le = ((R = S == null ? void 0 : S.settings) == null ? void 0 : R.language) === "zh" || ((E = S == null ? void 0 : S.settings) == null ? void 0 : E.language) === "en" ? S.settings.language : Ct(), B = ((W = S == null ? void 0 : S.paths) == null ? void 0 : W.data_dir) || B, c(S), m("");
    } catch (S) {
      m(String((S == null ? void 0 : S.message) || S));
    } finally {
      w(!1);
    }
  }, [n]), C = V(async (p, R, E) => {
    try {
      const W = await n.post($t, { item_id: p, kind: R });
      if (W && W.ok === !1) throw new Error(W.error || e("记录失败", "Could not save"));
      const S = { read: "unread", unread: "read", useful: "unuseful", unuseful: "useful", dislike: "undislike", undislike: "dislike" };
      T({ msg: It(R) || e("已记录", "Saved"), undo: E === void 0 ? () => C(p, S[R], "") : void 0 });
    } catch (W) {
      T({ msg: `${e("记录失败", "Could not save")}: ${String((W == null ? void 0 : W.message) || W)}` });
    }
    v();
  }, [n, v]);
  ce(() => {
    if (v(), (s == null ? void 0 : s.active) === !1) return;
    const p = setInterval(v, Tt);
    return () => clearInterval(p);
  }, [v, s == null ? void 0 : s.active]), ce(() => {
    if (!z) return;
    const p = setTimeout(() => T(null), 6e3);
    return () => clearTimeout(p);
  }, [z]);
  const b = (i == null ? void 0 : i.today) || null, _ = (b == null ? void 0 : b.items) || [], j = (i == null ? void 0 : i.profile) || null, Y = (j == null ? void 0 : j.areas) || {}, q = async () => {
    try {
      await n.post("/apps/zpd-daily/api/force", {}), await d.run(() => {
        v(), T({ msg: e("新的一批到了", "New cards are here") });
      }), T({ msg: e("正在生成新的一批，通常要几分钟。完成后会自动显示。", "Generating a new batch. This usually takes a few minutes; it shows up when done.") });
    } catch (p) {
      T({ msg: `${e("启动失败", "Could not start")}: ${String((p == null ? void 0 : p.message) || p)}` });
    }
  }, H = new Set(_.map((p) => p.id)), ee = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), L = ((i == null ? void 0 : i.history) || []).filter((p) => !H.has(p.id) && !p.read_at && !p.dislike_at && (p.date || "") >= ee), [J, pe] = k(!0), K = _.filter((p) => p.read_at).length, te = _.filter((p) => p.useful_at).length, he = _.filter((p) => p.kind === "explore").length, ne = Lt(n, ((ue = i == null ? void 0 : i.chat) == null ? void 0 : ue.slot) || "", !!((le = i == null ? void 0 : i.chat) != null && le.setup), (p) => T({ msg: p })), re = (p) => ne.open({ ...p, date: p.date || (b == null ? void 0 : b.date) });
  return /* @__PURE__ */ o("div", { style: { height: "100%", display: "flex", minHeight: 0, color: r.text }, children: [
    /* @__PURE__ */ t("div", { style: { flex: 1, minWidth: 0, overflowY: "auto" }, children: /* @__PURE__ */ o("div", { className: "zpd-page", style: { display: "grid", gap: 16, alignContent: "start", padding: "22px 26px 40px", maxWidth: 1400, margin: "0 auto" }, children: [
      /* @__PURE__ */ o("div", { style: { ...P, padding: "22px 24px", background: `linear-gradient(135deg, ${A("#30a46c", 12)}, ${A("#4f7bf7", 12)})` }, children: [
        /* @__PURE__ */ o("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ t(it, { size: 20, color: "#30a46c" }),
          /* @__PURE__ */ t("h1", { style: { margin: 0, fontSize: 20, fontWeight: 700, color: r.strong }, children: "ZPD Daily" }),
          /* @__PURE__ */ o("span", { style: y, children: [
            b ? `${Ye(b.date)}${b.batch > 1 ? e(` 第 ${b.batch} 批`, ` batch ${b.batch}`) : ""} · ${e("更新于", "updated")} ${G(b.generated_at)}` : "",
            (ge = d.job) != null && ge.next_run_ts ? `${b ? " · " : ""}${e("下次定时", "next run")} ${G(new Date(d.job.next_run_ts * 1e3).toISOString())}` : ""
          ] }),
          /* @__PURE__ */ o("span", { style: { marginLeft: "auto", display: "flex", gap: 8 }, children: [
            /* @__PURE__ */ o(I, { onClick: q, color: r.ok, title: e("再生成一批新卡片", "Generate a new batch"), active: d.running, children: [
              d.running ? /* @__PURE__ */ t(me, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ t(xe, { size: 14 }),
              d.running ? e("生成中…", "Generating…") : e("再来一批", "More")
            ] }),
            /* @__PURE__ */ o(I, { onClick: () => ne.open(null), color: r.accent, title: e("打开 ZPD 学习对话", "Open the ZPD learning chat"), children: [
              /* @__PURE__ */ t(ot, { size: 14 }),
              e("提问", "Ask")
            ] }),
            /* @__PURE__ */ o(I, { onClick: v, color: r.accent, title: e("重新读取", "Reload"), children: [
              /* @__PURE__ */ t(Ee, { size: 14, style: { animation: g ? "spin 1s linear infinite" : void 0 } }),
              e("重新读取", "Reload")
            ] })
          ] })
        ] }),
        /* @__PURE__ */ o("p", { style: { margin: "10px 0 0", fontSize: 14.5, lineHeight: 1.7, color: r.strong }, children: [
          e(
            `每批 ${((ie = i == null ? void 0 : i.settings) == null ? void 0 : ie.cards) ?? 3} 张卡片，直接写出原文里对你是新的部分，不用打开原文也能读完。读完点「已读」，觉得有用点「有用」，以后会多推这一类；看完还想要，点「再来一批」。`,
            `${((ye = i == null ? void 0 : i.settings) == null ? void 0 : ye.cards) ?? 3} cards per batch, each telling you what in the source is new to you, so you do not need to open it. Mark Read when done and Useful for more like it; want more now, press More.`
          ),
          _.length > 0 && e(` 今天 ${_.length} 张（探索 ${he} 张），已读 ${K} 张，有用 ${te} 张。`, ` Today: ${_.length} cards (${he} explore), ${K} read, ${te} useful.`)
        ] }),
        (b == null ? void 0 : b.note) && /* @__PURE__ */ t("p", { style: { ...y, margin: "6px 0 0" }, children: b.note })
      ] }),
      /* @__PURE__ */ o("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ t(Rt, { value: l, onChange: h }),
        f && /* @__PURE__ */ o(N, { color: r.danger, children: [
          e("读取失败", "Load failed"),
          ": ",
          f
        ] })
      ] }),
      l === "today" && (_.length ? /* @__PURE__ */ o("div", { style: { display: "grid", gap: 16 }, children: [
        _.map((p) => /* @__PURE__ */ t(ze, { it: p, labels: Y, onAsk: re, onMark: (R, E) => C(R, E) }, p.id)),
        L.length > 0 && /* @__PURE__ */ o(nt, { children: [
          /* @__PURE__ */ o(
            "button",
            {
              type: "button",
              onClick: () => pe((p) => !p),
              "aria-expanded": J,
              style: { display: "flex", alignItems: "center", gap: 8, border: 0, background: "transparent", cursor: "pointer", padding: "6px 2px", color: r.strong, fontSize: 15, fontWeight: 650 },
              children: [
                /* @__PURE__ */ t(Be, { size: 15 }),
                e(`之前没读的（${L.length} 张）`, `Unread from earlier (${L.length})`),
                /* @__PURE__ */ t("span", { style: { ...y, fontWeight: 400 }, children: e("最近 30 天漏掉的卡片。有没读的卡片时，定时任务会先不生成新的。", "Missed in the last 30 days. While cards are unread, scheduled runs wait.") }),
                /* @__PURE__ */ t(Ge, { size: 15, style: { transform: J ? "rotate(180deg)" : void 0 } })
              ]
            }
          ),
          J && L.slice(0, 12).map((p) => /* @__PURE__ */ t(ze, { it: p, labels: Y, onAsk: re, onMark: (R, E) => C(R, E) }, p.id)),
          J && L.length > 12 && /* @__PURE__ */ t("p", { style: y, children: e(`还有 ${L.length - 12} 张，在「历史」里按「未读」查看。`, `${L.length - 12} more under History → Unread.`) })
        ] }),
        /* @__PURE__ */ o("div", { style: { ...P, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", justifyContent: "center", textAlign: "center", padding: "22px 24px", borderStyle: "dashed" }, children: [
          /* @__PURE__ */ o("span", { style: { fontSize: 14, color: r.strong }, children: [
            K >= _.length ? e("这一批都读完了。", "All read in this batch.") : e(`这一批还有 ${_.length - K} 张没读。`, `${_.length - K} left to read in this batch.`),
            (b == null ? void 0 : b.batch) > 1 ? e(` 今天第 ${b.batch} 批。`, ` Batch ${b.batch} today.`) : "",
            L.length > 0 ? e(` 之前还有 ${L.length} 张没读。`, ` ${L.length} unread from earlier.`) : ""
          ] }),
          /* @__PURE__ */ o(I, { color: r.accent, title: e("按当前画像、探索档位和每批条数再生成一批", "Generate another batch with your current profile and settings"), onClick: q, active: d.running, children: [
            d.running ? /* @__PURE__ */ t(me, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ t(Ee, { size: 14 }),
            d.running ? e("正在生成新的一批…", "Generating a new batch…") : e("再来一批", "More")
          ] }),
          /* @__PURE__ */ t("span", { style: y, children: e(`当前探索档位 ${((oe = i == null ? void 0 : i.settings) == null ? void 0 : oe.explore_level) ?? 3}/5，每批 ${((fe = i == null ? void 0 : i.settings) == null ? void 0 : fe.cards) ?? 3} 张，前面几批会留在「历史」里。`, `Exploration ${((D = i == null ? void 0 : i.settings) == null ? void 0 : D.explore_level) ?? 3}/5, ${((Z = i == null ? void 0 : i.settings) == null ? void 0 : Z.cards) ?? 3} per batch. Earlier batches stay in History.`) })
        ] })
      ] }) : i ? j ? /* @__PURE__ */ t("p", { style: y, children: e("今天的卡片还没有生成。可以等下一次定时运行，或点上面的「再来一批」。", "No cards yet today. Wait for the next run, or press More above.") }) : /* @__PURE__ */ o("div", { style: { ...P, display: "grid", gap: 10 }, children: [
        /* @__PURE__ */ t("h3", { style: { margin: 0, fontSize: 16, color: r.strong }, children: e("第一次使用", "Getting started") }),
        /* @__PURE__ */ t("p", { style: { margin: 0, fontSize: 14, lineHeight: 1.7, color: r.strong }, children: e("不用先填任何东西。点下面的按钮，agent 会从 Kiro Crew 的 memory 和过往对话建立你的学习画像，再给出第一批卡片，通常要几分钟。以后每次运行都会自动更新画像。推送时间和探索档位可以在「设置」里改。", "Nothing to fill in first. Press the button and the agent builds your learner profile from your Kiro Crew memory and past chats, then delivers your first batch; this usually takes a few minutes. Every later run keeps the profile up to date. Change the schedule and exploration level in Settings.") }),
        /* @__PURE__ */ o("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ o(I, { color: r.ok, title: e("生成第一批", "Generate the first batch"), onClick: q, active: d.running, children: [
            d.running ? /* @__PURE__ */ t(me, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ t(xe, { size: 14 }),
            d.running ? e("正在生成…", "Generating…") : e("生成第一批", "Generate the first batch")
          ] }),
          /* @__PURE__ */ o(I, { color: r.accent, title: e("去设置", "Open Settings"), onClick: () => h("settings"), children: [
            /* @__PURE__ */ t(_e, { size: 14 }),
            e("去设置", "Open Settings")
          ] })
        ] })
      ] }) : /* @__PURE__ */ t("p", { style: y, children: e("读取中…", "Loading…") })),
      l === "history" && /* @__PURE__ */ t(Nt, { items: (i == null ? void 0 : i.history) || [], labels: Y, onAsk: re, onMark: (p, R) => C(p, R) }),
      l === "profile" && /* @__PURE__ */ t(Bt, { p: j, log: (i == null ? void 0 : i.profile_log) || [], level: ((Q = i == null ? void 0 : i.settings) == null ? void 0 : Q.explore_level) ?? 3, history: (i == null ? void 0 : i.history) || [] }),
      l === "settings" && i && /* @__PURE__ */ t(Ht, { api: n, cron: d, settings: i.settings || {}, onSaved: v, notify: (p) => T({ msg: p }) })
    ] }) }),
    z && /* @__PURE__ */ o("div", { role: "status", style: {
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
      color: r.strong,
      background: "var(--bg-elevated, var(--bg, #fff))",
      border: `1px solid ${r.border}`,
      boxShadow: "0 8px 24px rgba(0,0,0,.18)"
    }, children: [
      /* @__PURE__ */ t("span", { children: z.msg }),
      z.undo && /* @__PURE__ */ o(I, { color: r.accent, title: e("撤销", "Undo"), onClick: () => {
        const p = z.undo;
        T(null), p();
      }, children: [
        /* @__PURE__ */ t(st, { size: 13 }),
        e("撤销", "Undo")
      ] })
    ] }),
    /* @__PURE__ */ t("style", { children: "@keyframes spin{to{transform:rotate(360deg)}} details>summary::-webkit-details-marker{display:none} .zpd-page{container-type:inline-size} .zpd-body{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);column-gap:32px} @container (max-width:820px){.zpd-body{grid-template-columns:minmax(0,1fr)}}" })
  ] });
}
export {
  qt as default
};
