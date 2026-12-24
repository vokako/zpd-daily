import { jsxs as r, jsx as n } from "react/jsx-runtime";
import { useAppApi as Ae, useAppInfo as Le, useChatLauncher as We } from "@kirocrew/app-sdk";
import { useState as v, useCallback as O, useEffect as K, useRef as ce } from "react";
import { GraduationCap as De, Loader2 as de, Sparkles as ge, MessagesSquare as Ee, RefreshCw as xe, Settings as Ce, Undo2 as je, Lightbulb as He, Compass as Pe, Footprints as Ne, FlaskConical as Oe, Telescope as ue, Target as Be, Star as ye, Check as fe, HelpCircle as Me, ExternalLink as Ze, MessageCircleQuestion as Ue, Layers as pe, Save as ke, Play as Fe, CalendarClock as Ke, History as Ge, ChevronDown as Je, ScrollText as Ye } from "lucide-react";
const qe = "/apps/zpd-daily/api/state", Qe = "/apps/zpd-daily/api/feedback", oe = "/apps/zpd-daily/api/chat", Ve = "zpd-daily-chat", Xe = "ZPD Daily 学习", en = "/apps/zpd-daily/api/settings", he = "/api/crons", nn = "zpd-daily/daily-refresh";
let G = "", J = "";
const ve = () => `这是 ZPD Daily 的专用学习对话。以后这里的每个问题都请先读 ${G}/scripts/CHAT_GUIDE.md 并照做（APP=${G}，DATA=${J}）：按 ${J}/profile.json 里的学习画像调整解释深浅，已掌握的不再解释。读完回一句「好的」即可。`, rn = 5 * 6e4, _e = "Asia/Shanghai", t = {
  text: "var(--text, #1f2328)",
  strong: "var(--text-strong, var(--text, #111))",
  muted: "var(--muted, #6b7280)",
  border: "var(--border, rgba(127,127,127,.18))",
  card: "var(--card, var(--bg-elevated, transparent))",
  accent: "var(--accent, #4f7bf7)",
  danger: "var(--danger, #e5484d)",
  warn: "var(--warn, #f5a524)",
  ok: "var(--ok, #30a46c)"
}, I = (e, l = 14) => `color-mix(in srgb, ${e} ${l}%, transparent)`, A = {
  background: t.card,
  color: t.text,
  border: `1px solid ${t.border}`,
  borderRadius: 16,
  padding: "18px 20px",
  minWidth: 0
}, h = { fontSize: 12, color: t.muted, lineHeight: 1.5 }, we = ["#8b5cf6", "#f59e0b", "#3e93de", "#30a46c", "#ec4899", "#e5484d", "#14b8a6", "#a16207", "#7c3aed", "#0891b2"], le = new Proxy({
  research: "#6366f1",
  systems: "#0ea5e9",
  strategy: "#d97706",
  economics: "#059669",
  learning: "#db2777",
  industry: "#64748b"
}, {
  get: (e, l) => e[l] || (l ? we[[...l].reduce((a, s) => a * 31 + s.charCodeAt(0) >>> 0, 7) % we.length] : void 0)
}), tn = {
  read: { on: "read", off: "unread", label: "已读", icon: /* @__PURE__ */ n(fe, { size: 14 }), color: t.ok, hint: "标记已读，阅读记录会留在历史里" },
  useful: { on: "useful", off: "unuseful", label: "有用", icon: /* @__PURE__ */ n(ye, { size: 14 }), color: t.warn, hint: "标记有用：以后多推这一类，并接着讲这个主题" }
}, ln = {
  read: "已标记已读",
  unread: "已取消已读",
  useful: "已标记有用，以后会多推这一类",
  unuseful: "已取消有用"
};
function P(e) {
  if (!e) return "";
  const l = new Date(e);
  return isNaN(l.getTime()) ? String(e) : l.toLocaleString("zh-CN", { timeZone: _e, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: !1 });
}
function Te(e) {
  if (!e) return "";
  const l = /* @__PURE__ */ new Date(`${e}T12:00:00+08:00`);
  return isNaN(l.getTime()) ? e : l.toLocaleDateString("zh-CN", { timeZone: _e, month: "long", day: "numeric", weekday: "short" });
}
function W({ color: e, children: l }) {
  return /* @__PURE__ */ n("span", { style: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    padding: "2px 9px",
    borderRadius: 999,
    fontSize: 11.5,
    fontWeight: 600,
    whiteSpace: "nowrap",
    color: e,
    background: I(e, 14)
  }, children: l });
}
function _({ onClick: e, active: l, color: a, title: s, children: i }) {
  const [c, m] = v(!1);
  return /* @__PURE__ */ n(
    "button",
    {
      type: "button",
      onClick: e,
      title: s,
      "aria-label": s,
      "aria-pressed": l,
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
        fontWeight: l ? 650 : 500,
        border: `1px solid ${l || c ? a : t.border}`,
        background: l ? I(a, 18) : c ? I(a, 8) : "transparent",
        color: l || c ? a : t.text,
        transition: "background .15s, border-color .15s"
      },
      children: i
    }
  );
}
function F({ icon: e, label: l, color: a, children: s }) {
  return /* @__PURE__ */ r("div", { style: { display: "grid", gridTemplateColumns: "22px 1fr", gap: 8, alignItems: "start" }, children: [
    /* @__PURE__ */ n("span", { style: { width: 22, height: 22, borderRadius: 7, display: "grid", placeItems: "center", color: a, background: I(a, 14), marginTop: 1 }, children: e }),
    /* @__PURE__ */ r("div", { style: { minWidth: 0 }, children: [
      /* @__PURE__ */ n("div", { style: { ...h, fontWeight: 600, color: a }, children: l }),
      /* @__PURE__ */ n("div", { style: { fontSize: 14, lineHeight: 1.65, color: t.strong }, children: s })
    ] })
  ] });
}
function Ie({ it: e, labels: l, onMark: a, onAsk: s }) {
  var k;
  const i = le[e.area] || t.accent, [c, m] = v(!1), w = e.kind === "explore", d = Array.isArray(e.points) ? e.points : [], f = !d.length, b = !!e.read_at, p = !!e.useful_at, u = [
    e.example && /* @__PURE__ */ n(F, { icon: /* @__PURE__ */ n(He, { size: 13 }), label: "原文里的例子", color: t.warn, children: e.example }, "ex"),
    w && e.bridge && /* @__PURE__ */ n(F, { icon: /* @__PURE__ */ n(Pe, { size: 13 }), label: "和你的工作有什么关系", color: i, children: e.bridge }, "br"),
    e.known && /* @__PURE__ */ n(F, { icon: /* @__PURE__ */ n(Ne, { size: 13 }), label: "你已经会的", color: t.muted, children: e.known }, "kn"),
    f && e.next_step && /* @__PURE__ */ n(F, { icon: /* @__PURE__ */ n(ge, { size: 13 }), label: "新的一步", color: i, children: e.next_step }, "ns"),
    e.try && /* @__PURE__ */ n(F, { icon: /* @__PURE__ */ n(Oe, { size: 13 }), label: "动手试试（30 分钟内）", color: t.ok, children: e.try }, "tr")
  ].filter(Boolean);
  return /* @__PURE__ */ r("article", { style: { ...A, display: "grid", gap: 14, borderLeft: `4px solid ${i}`, padding: "20px 24px", opacity: b && !p ? 0.92 : 1 }, children: [
    /* @__PURE__ */ r("header", { style: { display: "grid", gap: 6 }, children: [
      /* @__PURE__ */ r("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ r(W, { color: i, children: [
          w ? /* @__PURE__ */ n(ue, { size: 12 }) : /* @__PURE__ */ n(Be, { size: 12 }),
          w ? "探索" : "本职",
          " · ",
          ((k = l[e.area]) == null ? void 0 : k.label) || e.area
        ] }),
        e.source && /* @__PURE__ */ n("span", { style: h, children: e.source }),
        /* @__PURE__ */ r("span", { style: { marginLeft: "auto", display: "flex", gap: 6 }, children: [
          p && /* @__PURE__ */ r(W, { color: t.warn, children: [
            /* @__PURE__ */ n(ye, { size: 11 }),
            "有用"
          ] }),
          b && /* @__PURE__ */ r(W, { color: t.ok, children: [
            /* @__PURE__ */ n(fe, { size: 11 }),
            "已读 ",
            P(e.read_at)
          ] })
        ] })
      ] }),
      /* @__PURE__ */ n("h3", { style: { margin: 0, color: t.strong, fontSize: 17, fontWeight: 680, lineHeight: 1.45 }, children: e.title }),
      e.takeaway && /* @__PURE__ */ n("p", { style: { margin: 0, fontSize: 15, lineHeight: 1.6, fontWeight: 600, color: i }, children: e.takeaway })
    ] }),
    (d.length > 0 || u.length > 0) && /* @__PURE__ */ r("div", { className: d.length && u.length ? "zpd-body" : void 0, style: { display: "grid", gap: 14 }, children: [
      d.length > 0 && /* @__PURE__ */ r("div", { children: [
        /* @__PURE__ */ n("div", { style: { ...h, fontWeight: 600, marginBottom: 4 }, children: "对你是新的" }),
        /* @__PURE__ */ n("ul", { style: { margin: 0, paddingLeft: 18, display: "grid", gap: 6, fontSize: 14, lineHeight: 1.65, color: t.strong }, children: d.map((z, y) => /* @__PURE__ */ n("li", { children: z }, y)) }),
        e.skipped && /* @__PURE__ */ n("div", { style: { ...h, marginTop: 6 }, children: e.skipped })
      ] }),
      u.length > 0 && /* @__PURE__ */ n("div", { style: { display: "grid", gap: 12, alignContent: "start" }, children: u })
    ] }),
    c && /* @__PURE__ */ n("div", { style: { padding: "10px 12px", borderRadius: 10, background: I(t.accent, 8), fontSize: 14, lineHeight: 1.6, color: t.strong }, children: e.check }),
    /* @__PURE__ */ r("footer", { style: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", paddingTop: 12, borderTop: `1px solid ${t.border}` }, children: [
      e.id && ["read", "useful"].map((z) => {
        const y = tn[z], C = z === "read" ? b : p;
        return /* @__PURE__ */ r(
          _,
          {
            color: y.color,
            title: C ? `取消${y.label}` : y.hint,
            active: C,
            onClick: () => a(e.id, C ? y.off : y.on),
            children: [
              y.icon,
              y.label
            ]
          },
          z
        );
      }),
      e.check && /* @__PURE__ */ r(
        "button",
        {
          type: "button",
          onClick: () => m((z) => !z),
          "aria-expanded": c,
          style: { display: "inline-flex", alignItems: "center", gap: 6, border: 0, background: "transparent", padding: "0 4px", cursor: "pointer", color: t.accent, fontSize: 13 },
          children: [
            /* @__PURE__ */ n(Me, { size: 14 }),
            c ? "收起自测题" : "看自测题"
          ]
        }
      ),
      /* @__PURE__ */ r("span", { style: { marginLeft: "auto", display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ r(
          "a",
          {
            href: e.link,
            target: "_blank",
            rel: "noreferrer",
            style: { display: "inline-flex", alignItems: "center", gap: 5, color: t.muted, fontSize: 12.5, textDecoration: "none" },
            children: [
              /* @__PURE__ */ n(Ze, { size: 13 }),
              "原文（可选",
              e.read_min ? `，约 ${e.read_min} 分钟` : "",
              "）"
            ]
          }
        ),
        /* @__PURE__ */ r(
          "button",
          {
            type: "button",
            onClick: () => s(e),
            style: { display: "inline-flex", alignItems: "center", gap: 6, border: `1px solid ${t.border}`, borderRadius: 9, height: 30, padding: "0 11px", background: "transparent", cursor: "pointer", color: t.accent, fontSize: 12.5 },
            children: [
              /* @__PURE__ */ n(Ue, { size: 14 }),
              "问这张卡"
            ]
          }
        )
      ] })
    ] })
  ] });
}
function an(e) {
  return [
    `关于 ZPD Daily 卡片「${e.title}」（${e.date || ""} ${e.kind === "explore" ? "探索" : "本职"}，area: ${e.area}，topic_id: ${e.topic_id}）`,
    e.takeaway && `结论：${e.takeaway}`,
    ...Array.isArray(e.points) ? e.points.map((a) => `- ${a}`) : [],
    e.example && `例子：${e.example}`,
    e.bridge && `和工作的关系：${e.bridge}`,
    `原文：${e.link}`
  ].filter(Boolean).join(`
`);
}
function ze(e, l) {
  return [`【ZPD Daily 提问】请按 ${G}/scripts/CHAT_GUIDE.md 回答，深浅按 ${J}/profile.json 的画像。`, l ? an(l) : "", `问题：${e}`].filter(Boolean).join(`

`);
}
function on(e, l, a, s) {
  const { openChat: i } = We(), c = ce(l);
  K(() => {
    l && (c.current = l);
  }, [l]);
  const m = O(async () => {
    var b;
    if (c.current) return c.current;
    const d = await e.post("/api/chat/slots", { name: Ve, title: Xe, agent: "kirocrew" }), f = (d == null ? void 0 : d.key) || (d == null ? void 0 : d.slot_key) || (d == null ? void 0 : d.name) || ((b = d == null ? void 0 : d.slot) == null ? void 0 : b.key) || "";
    if (!f) throw new Error("没有拿到会话 key");
    return c.current = f, await e.post(oe, { slot: f }).catch(() => {
    }), f;
  }, [e]);
  return { open: O(async (d) => {
    try {
      const f = await m();
      a ? i(d ? { slotKey: f, message: ze("", d), autoSend: !1 } : { slotKey: f }) : (i({ slotKey: f, message: d ? `${ve()}

${ze("", d)}` : ve(), autoSend: !d }), await e.post(oe, { setup: f }).catch(() => {
      })), d && e.post(oe, { asked: `问这张卡：${d.title}`, status: "opened", item_id: d.id || "" }).catch(() => {
      });
    } catch (f) {
      s(`打开学习对话失败：${String((f == null ? void 0 : f.message) || f)}`);
    }
  }, [e, m, a, i, s]) };
}
function sn({ value: e, onChange: l }) {
  const a = [
    { k: "today", label: "今日", icon: /* @__PURE__ */ n(ge, { size: 14 }) },
    { k: "history", label: "历史", icon: /* @__PURE__ */ n(Ge, { size: 14 }) },
    { k: "profile", label: "我的画像", icon: /* @__PURE__ */ n(pe, { size: 14 }) },
    { k: "settings", label: "设置", icon: /* @__PURE__ */ n(Ce, { size: 14 }) }
  ];
  return /* @__PURE__ */ n("div", { role: "tablist", style: { display: "inline-flex", gap: 4, padding: 4, borderRadius: 12, border: `1px solid ${t.border}` }, children: a.map((s) => /* @__PURE__ */ r(
    "button",
    {
      role: "tab",
      type: "button",
      "aria-selected": e === s.k,
      onClick: () => l(s.k),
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
        fontWeight: e === s.k ? 650 : 500,
        background: e === s.k ? I(t.accent, 16) : "transparent",
        color: e === s.k ? t.accent : t.text
      },
      children: [
        s.icon,
        s.label
      ]
    },
    s.k
  )) });
}
const cn = [
  { k: "all", label: "全部" },
  { k: "useful", label: "有用" },
  { k: "read", label: "已读" },
  { k: "unread", label: "未读" }
];
function dn({ h: e, labels: l, onMark: a, onAsk: s }) {
  var m;
  const [i, c] = v(!1);
  return /* @__PURE__ */ r("div", { style: { borderTop: `1px solid ${t.border}` }, children: [
    /* @__PURE__ */ r(
      "button",
      {
        type: "button",
        onClick: () => c((w) => !w),
        "aria-expanded": i,
        style: { display: "flex", flexWrap: "wrap", width: "100%", gap: "6px 10px", alignItems: "center", padding: "9px 2px", border: 0, background: "transparent", cursor: "pointer", color: t.text, textAlign: "left", fontSize: 13.5 },
        children: [
          /* @__PURE__ */ n("span", { style: { width: 8, height: 8, borderRadius: 99, flexShrink: 0, background: le[e.area] || t.muted }, title: (m = l[e.area]) == null ? void 0 : m.label }),
          /* @__PURE__ */ r("span", { style: { flex: "1 1 260px", minWidth: 0 }, children: [
            /* @__PURE__ */ n("span", { style: { color: t.strong, fontWeight: 600 }, children: e.title }),
            e.takeaway && /* @__PURE__ */ n("span", { style: { ...h, display: "block" }, children: e.takeaway })
          ] }),
          /* @__PURE__ */ r("span", { style: { display: "flex", gap: 6, flexShrink: 0, alignItems: "center", marginLeft: "auto" }, children: [
            e.useful_at && /* @__PURE__ */ r(W, { color: t.warn, children: [
              /* @__PURE__ */ n(ye, { size: 11 }),
              "有用"
            ] }),
            e.read_at ? /* @__PURE__ */ r(W, { color: t.ok, children: [
              /* @__PURE__ */ n(fe, { size: 11 }),
              "已读 ",
              P(e.read_at)
            ] }) : /* @__PURE__ */ n("span", { style: h, children: "未读" }),
            /* @__PURE__ */ n(Je, { size: 15, color: t.muted, style: { transform: i ? "rotate(180deg)" : void 0, transition: "transform .15s" } })
          ] })
        ]
      }
    ),
    i && /* @__PURE__ */ n("div", { style: { padding: "4px 0 14px" }, children: /* @__PURE__ */ n(Ie, { it: e, labels: l, onMark: a, onAsk: s }) })
  ] });
}
function pn({ items: e, labels: l, onMark: a, onAsk: s }) {
  const [i, c] = v("all");
  if (!e.length) return /* @__PURE__ */ n("p", { style: h, children: "还没有历史记录。" });
  const m = (p) => i === "all" || (i === "useful" ? !!p.useful_at : i === "read" ? !!p.read_at : !p.read_at), w = e.filter(m), d = {};
  w.forEach((p) => {
    (d[p.date] = d[p.date] || []).push(p);
  });
  const f = e.filter((p) => p.read_at).length, b = e.filter((p) => p.useful_at).length;
  return /* @__PURE__ */ r("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ r("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }, children: [
      cn.map((p) => /* @__PURE__ */ n(_, { color: t.accent, title: p.label, active: i === p.k, onClick: () => c(p.k), children: p.label }, p.k)),
      /* @__PURE__ */ r("span", { style: { ...h, marginLeft: "auto" }, children: [
        "共 ",
        e.length,
        " 张，已读 ",
        f,
        "，有用 ",
        b,
        "。点一行展开整张卡片。"
      ] })
    ] }),
    !w.length && /* @__PURE__ */ n("p", { style: h, children: "没有符合的卡片。" }),
    Object.entries(d).map(([p, u]) => /* @__PURE__ */ r("section", { style: A, children: [
      /* @__PURE__ */ r("h3", { style: { margin: "0 0 6px", fontSize: 14.5, color: t.strong }, children: [
        Te(p),
        /* @__PURE__ */ r("span", { style: { ...h, marginLeft: 8, fontWeight: 400 }, children: [
          u.length,
          " 张"
        ] })
      ] }),
      u.map((k) => /* @__PURE__ */ n(dn, { h: k, labels: l, onMark: a, onAsk: s }, k.id))
    ] }, p))
  ] });
}
function se({ title: e, hint: l, color: a, items: s, labels: i }) {
  return /* @__PURE__ */ r("section", { style: { ...A, borderTop: `3px solid ${a}` }, children: [
    /* @__PURE__ */ r("header", { style: { display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }, children: [
      /* @__PURE__ */ n("h3", { style: { margin: 0, fontSize: 15.5, color: t.strong }, children: e }),
      /* @__PURE__ */ r("span", { style: { ...h, marginLeft: "auto" }, children: [
        s.length,
        " 项"
      ] })
    ] }),
    /* @__PURE__ */ n("p", { style: { ...h, margin: "0 0 8px" }, children: l }),
    s.map((c) => {
      var m;
      return /* @__PURE__ */ r("details", { style: { padding: "7px 0", borderTop: `1px solid ${t.border}` }, children: [
        /* @__PURE__ */ r("summary", { style: { cursor: "pointer", fontSize: 13.5, lineHeight: 1.55, color: t.text, listStyle: "none" }, children: [
          c.area && /* @__PURE__ */ n("span", { style: { display: "inline-block", width: 8, height: 8, borderRadius: 99, marginRight: 8, background: le[c.area] || t.muted }, title: (m = i[c.area]) == null ? void 0 : m.label }),
          c.topic,
          c.progress ? /* @__PURE__ */ r("span", { style: { ...h, marginLeft: 6 }, children: [
            "已懂 ",
            c.progress,
            " 次"
          ] }) : null
        ] }),
        /* @__PURE__ */ n("ul", { style: { ...h, margin: "6px 0 0", paddingLeft: 18 }, children: (c.evidence || []).map((w, d) => /* @__PURE__ */ n("li", { children: w }, d)) })
      ] }, c.id);
    })
  ] });
}
const te = [
  { n: 0, label: "完全利用", explore: 0, fresh: 0 },
  { n: 1, label: "以利用为主", explore: 1 / 3, fresh: 0 },
  { n: 2, label: "利用多于探索", explore: 1 / 3, fresh: 1 / 3 },
  { n: 3, label: "探索多于利用", explore: 2 / 3, fresh: 2 / 3 },
  { n: 4, label: "以探索为主", explore: 2 / 3, fresh: 1 },
  { n: 5, label: "完全探索", explore: 1, fresh: 1 }
], Se = (e, l) => Math.floor(e * l + 0.5);
function hn(e, l) {
  const a = te[e], s = Se(a.explore, l), i = l - s, c = Se(a.fresh, l);
  return `每批 ${l} 张：本职 ${i} 张、探索 ${s} 张${c ? `，至少 ${c} 张是画像里没有的新主题` : "，接着讲你正在学和标了「有用」的主题"}`;
}
const re = [
  ["mon", "一"],
  ["tue", "二"],
  ["wed", "三"],
  ["thu", "四"],
  ["fri", "五"],
  ["sat", "六"],
  ["sun", "日"]
], gn = { mon: "MON", tue: "TUE", wed: "WED", thu: "THU", fri: "FRI", sat: "SAT", sun: "SUN" };
function un(e, l) {
  const [a, s] = l.split(":").map((c) => parseInt(c, 10)), i = e.length === 7 ? "*" : re.filter(([c]) => e.includes(c)).map(([c]) => gn[c]).join(",");
  return `${s} ${a} * * ${i}`;
}
function $e() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
}
const L = {
  width: "100%",
  boxSizing: "border-box",
  borderRadius: 10,
  border: `1px solid ${t.border}`,
  padding: "8px 10px",
  fontSize: 13.5,
  lineHeight: 1.5,
  background: "transparent",
  color: t.text,
  fontFamily: "inherit"
};
function yn(e) {
  const [l, a] = v(null), [s, i] = v(""), c = O(async () => {
    try {
      const u = await e.get(he), k = (u == null ? void 0 : u.jobs) || [];
      a(k.find((z) => z.name === nn) || k.find((z) => z.app === "zpd-daily") || null), i("");
    } catch (u) {
      i(String((u == null ? void 0 : u.message) || u));
    }
  }, [e]);
  K(() => {
    c();
  }, [c]);
  const [m, w] = v(!1), d = m || !!(l != null && l.is_running), f = ce(null), b = ce(!1);
  K(() => {
    var k;
    if (d ? b.current = !0 : b.current && (b.current = !1, (k = f.current) == null || k.call(f)), !d) return;
    const u = setInterval(c, 1e4);
    return () => clearInterval(u);
  }, [d, c]);
  const p = O(async (u) => {
    if (!l) throw new Error(s || "没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。");
    w(!0);
    try {
      await e.post(`${he}/${encodeURIComponent(l.id)}/run`, {}), f.current = u || null, setTimeout(async () => {
        await c(), w(!1);
      }, 4e3);
    } catch (k) {
      throw w(!1), k;
    }
  }, [e, l, s, c]);
  return { job: l, err: s, reload: c, running: d, run: p };
}
function ne({ icon: e, title: l, hint: a, children: s }) {
  return /* @__PURE__ */ r("section", { style: { ...A, display: "grid", gap: 12 }, children: [
    /* @__PURE__ */ r("header", { style: { display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ n("span", { style: { alignSelf: "center", display: "grid", color: t.accent }, children: e }),
      /* @__PURE__ */ n("h3", { style: { margin: 0, fontSize: 15.5, color: t.strong }, children: l }),
      a && /* @__PURE__ */ n("span", { style: h, children: a })
    ] }),
    s
  ] });
}
function fn({ api: e, cron: l, settings: a, onSaved: s, notify: i }) {
  var be;
  const c = (a == null ? void 0 : a.schedule) || {}, [m, w] = v((a == null ? void 0 : a.explore_level) ?? 3), [d, f] = v((a == null ? void 0 : a.cards) ?? 3), [b, p] = v(c.days || re.map(([o]) => o)), [u, k] = v(c.time || "07:00"), [z, y] = v((a == null ? void 0 : a.name) || ""), [C, D] = v((a == null ? void 0 : a.role) || ""), [B, Y] = v((a == null ? void 0 : a.curious) || ""), [N, ae] = v((a == null ? void 0 : a.style) || ""), [q, Q] = v((a == null ? void 0 : a.notes_dir) || ""), [M, V] = v(((a == null ? void 0 : a.search_terms) || []).join("，")), [Z, X] = v(((a == null ? void 0 : a.areas) || []).map((o) => `${o.label}：${(o.keywords || []).join("，")}`).join(`
`)), [E, j] = v(""), U = (o) => o.split(/[,，、;；]/).map((x) => x.trim()).filter(Boolean), H = async (o, x) => {
    j(o);
    try {
      const $ = await e.post(en, x);
      if ($ && $.ok === !1) throw new Error($.error || "保存失败");
      return s(), !0;
    } catch ($) {
      return i(`保存失败：${String(($ == null ? void 0 : $.message) || $)}`), !1;
    } finally {
      j("");
    }
  }, g = async (o) => {
    w(o), await H("level", { explore_level: o }) && i(`探索档位改为 ${o}：${te[o].label}。下一次推荐开始生效。`);
  }, T = async (o) => {
    f(o), await H("cards", { cards: o }) && i(`每批改为 ${o} 张。下一批开始生效。`);
  }, S = async () => {
    if (!b.length) {
      i("至少选一天");
      return;
    }
    j("schedule");
    const o = $e();
    try {
      if (!l.job) throw new Error("没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。");
      await e.patch(`${he}/${encodeURIComponent(l.job.id)}`, { cron: un(b, u), timezone: o }), await H("schedule", { schedule: { days: b, time: u, timezone: o, job_id: l.job.id } }), await l.reload(), i("定时已更新");
    } catch (x) {
      i(`定时更新失败：${String((x == null ? void 0 : x.message) || x)}`);
    } finally {
      j("");
    }
  }, R = async () => {
    try {
      await l.run(s), i("已开始生成，完成后新卡片会出现在「今日」");
    } catch (o) {
      i(`启动失败：${String((o == null ? void 0 : o.message) || o)}`);
    }
  }, ie = async () => {
    const o = Z.split(`
`).map((x) => x.trim()).filter(Boolean).map((x, $) => {
      const [ee, Re = ""] = x.split(/[:：]/);
      return { key: (ee.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `area${$ + 1}`).slice(0, 24), label: ee.trim(), keywords: U(Re) };
    });
    await H("profile", { name: z, role: C, curious: B, style: N, notes_dir: q, search_terms: U(M), areas: o }) && i("已保存。画像会在下一次定时运行时按这些信息更新。");
  }, me = (be = l.job) != null && be.next_run_ts ? P(new Date(l.job.next_run_ts * 1e3).toISOString()) : "";
  return /* @__PURE__ */ r("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ r(ne, { icon: /* @__PURE__ */ n(ue, { size: 16 }), title: "探索与利用", hint: "像强化学习一样：利用是接着讲你在学的，探索是带你去没去过的地方。", children: [
      /* @__PURE__ */ n("div", { style: { display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 8 }, role: "radiogroup", "aria-label": "探索档位", children: te.map((o) => {
        const x = o.n === m;
        return /* @__PURE__ */ r(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": x,
            onClick: () => g(o.n),
            disabled: !!E,
            style: {
              display: "grid",
              gap: 4,
              padding: "10px 8px",
              borderRadius: 12,
              cursor: "pointer",
              textAlign: "center",
              border: `1px solid ${x ? t.accent : t.border}`,
              background: x ? I(t.accent, 16) : "transparent",
              color: x ? t.accent : t.text
            },
            children: [
              /* @__PURE__ */ n("span", { style: { fontSize: 20, fontWeight: 750 }, children: o.n }),
              /* @__PURE__ */ n("span", { style: { fontSize: 12, fontWeight: 600 }, children: o.label })
            ]
          },
          o.n
        );
      }) }),
      /* @__PURE__ */ r("div", { style: { display: "flex", justifyContent: "space-between", ...h }, children: [
        /* @__PURE__ */ n("span", { children: "← 利用（exploitation）" }),
        /* @__PURE__ */ n("span", { children: "探索（exploration）→" })
      ] }),
      /* @__PURE__ */ r("p", { style: { margin: 0, fontSize: 14, color: t.strong }, children: [
        "当前 ",
        m,
        " 档：",
        hn(m, d),
        "。默认 3 档。"
      ] })
    ] }),
    /* @__PURE__ */ r(ne, { icon: /* @__PURE__ */ n(pe, { size: 16 }), title: "每批几张", hint: "定时推送和「再来一批」都按这个数生成。默认 3 张。", children: [
      /* @__PURE__ */ n("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, role: "radiogroup", "aria-label": "每批条数", children: [1, 2, 3, 4, 5, 6, 7, 8].map((o) => {
        const x = o === d;
        return /* @__PURE__ */ n(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": x,
            onClick: () => T(o),
            disabled: !!E,
            style: {
              width: 44,
              height: 36,
              borderRadius: 10,
              cursor: "pointer",
              fontSize: 14.5,
              fontWeight: x ? 700 : 500,
              border: `1px solid ${x ? t.accent : t.border}`,
              background: x ? I(t.accent, 16) : "transparent",
              color: x ? t.accent : t.text
            },
            children: o
          },
          o
        );
      }) }),
      /* @__PURE__ */ n("p", { style: { ...h, margin: 0 }, children: "张数越多，每次生成越久。一批 5 张以上通常要 10 分钟以上。" })
    ] }),
    /* @__PURE__ */ r(ne, { icon: /* @__PURE__ */ n(Ke, { size: 16 }), title: "什么时候推送", hint: me ? `下次运行：${me}` : l.job ? "" : l.err ? `读不到定时任务：${l.err}` : "正在读取定时任务…", children: [
      /* @__PURE__ */ r("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }, children: [
        /* @__PURE__ */ n("span", { style: { ...h, marginRight: 4 }, children: "每周" }),
        re.map(([o, x]) => {
          const $ = b.includes(o);
          return /* @__PURE__ */ n(
            "button",
            {
              type: "button",
              "aria-pressed": $,
              onClick: () => p($ ? b.filter((ee) => ee !== o) : [...b, o]),
              style: {
                width: 36,
                height: 32,
                borderRadius: 9,
                cursor: "pointer",
                fontSize: 13.5,
                fontWeight: $ ? 650 : 500,
                border: `1px solid ${$ ? t.accent : t.border}`,
                background: $ ? I(t.accent, 16) : "transparent",
                color: $ ? t.accent : t.text
              },
              children: x
            },
            o
          );
        }),
        /* @__PURE__ */ n(_, { color: t.muted, title: "每天", onClick: () => p(re.map(([o]) => o)), children: "每天" }),
        /* @__PURE__ */ n(_, { color: t.muted, title: "工作日", onClick: () => p(["mon", "tue", "wed", "thu", "fri"]), children: "工作日" }),
        /* @__PURE__ */ n(
          "input",
          {
            type: "time",
            value: u,
            onChange: (o) => k(o.target.value),
            "aria-label": "时间",
            style: { ...L, width: 120, marginLeft: 8 }
          }
        ),
        /* @__PURE__ */ n("span", { style: h, children: $e() })
      ] }),
      /* @__PURE__ */ r("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ r(_, { color: t.accent, title: "保存定时", onClick: S, active: E === "schedule", children: [
          /* @__PURE__ */ n(ke, { size: 14 }),
          "保存定时"
        ] }),
        /* @__PURE__ */ r(_, { color: t.ok, title: "现在就生成一次", onClick: R, active: l.running, children: [
          l.running ? /* @__PURE__ */ n(de, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ n(Fe, { size: 14 }),
          l.running ? "正在生成…" : "现在生成一次"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(ne, { icon: /* @__PURE__ */ n(pe, { size: 16 }), title: "关于你", hint: `第一次使用要填工作和领域。之后定时 agent 会按你的阅读记录、学习对话和 Kiro Crew 历史自动更新这里，改动记在「我的画像」的更新记录里。${a != null && a.agent_edited_at ? `上次由 agent 更新：${P(a.agent_edited_at)}。` : ""}你手动改过的字段，agent 14 天内不动。`, children: [
      /* @__PURE__ */ r("div", { style: { display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }, children: [
        /* @__PURE__ */ r("label", { style: { display: "grid", gap: 4, ...h }, children: [
          "称呼",
          /* @__PURE__ */ n("input", { style: L, value: z, onChange: (o) => y(o.target.value), placeholder: "例如：Chen" })
        ] }),
        /* @__PURE__ */ r("label", { style: { display: "grid", gap: 4, ...h }, children: [
          "你的笔记或周报目录（可选，本机路径）",
          /* @__PURE__ */ n("input", { style: L, value: q, onChange: (o) => Q(o.target.value), placeholder: "例如：~/notes/weekly" })
        ] })
      ] }),
      /* @__PURE__ */ r("label", { style: { display: "grid", gap: 4, ...h }, children: [
        "你的工作（一两句）",
        /* @__PURE__ */ n("textarea", { style: L, rows: 2, value: C, onChange: (o) => D(o.target.value), placeholder: "例如：后端工程师，负责支付系统，最近在做服务拆分" })
      ] }),
      /* @__PURE__ */ r("label", { style: { display: "grid", gap: 4, ...h }, children: [
        "表达偏好（可选，卡片和学习对话都按这个写；留空时 agent 按你平时的说法总结）",
        /* @__PURE__ */ n("input", { style: L, value: N, onChange: (o) => ae(o.target.value), placeholder: "例如：中文，技术词保留英文，句子短" })
      ] }),
      /* @__PURE__ */ r("label", { style: { display: "grid", gap: 4, ...h }, children: [
        "本职领域（一行一个，格式「名称：关键词，关键词」）",
        /* @__PURE__ */ n("textarea", { style: L, rows: 4, value: Z, onChange: (o) => X(o.target.value), placeholder: `支付系统：payment，清结算，对账
微服务：service mesh，gRPC，拆分` })
      ] }),
      /* @__PURE__ */ r("div", { style: { display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }, children: [
        /* @__PURE__ */ r("label", { style: { display: "grid", gap: 4, ...h }, children: [
          "想去的方向（可选）",
          /* @__PURE__ */ n("input", { style: L, value: B, onChange: (o) => Y(o.target.value), placeholder: "例如：认知科学、组织设计、经济学" })
        ] }),
        /* @__PURE__ */ r("label", { style: { display: "grid", gap: 4, ...h }, children: [
          "新闻搜索词（逗号分隔）",
          /* @__PURE__ */ n("input", { style: L, value: M, onChange: (o) => V(o.target.value), placeholder: "例如：OpenAI，Kubernetes" })
        ] })
      ] }),
      /* @__PURE__ */ n("div", { children: /* @__PURE__ */ r(_, { color: t.accent, title: "保存", onClick: ie, active: E === "profile", children: [
        /* @__PURE__ */ n(ke, { size: 14 }),
        "保存"
      ] }) })
    ] })
  ] });
}
function mn({ log: e }) {
  return /* @__PURE__ */ r("section", { style: A, children: [
    /* @__PURE__ */ r("header", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }, children: [
      /* @__PURE__ */ n(Ye, { size: 15, color: t.accent }),
      /* @__PURE__ */ n("h3", { style: { margin: 0, fontSize: 15.5, color: t.strong }, children: "画像更新记录" }),
      /* @__PURE__ */ n("span", { style: { ...h, marginLeft: "auto" }, children: "每天 07:00 由定时 agent 按阅读记录、学习对话和周报更新" })
    ] }),
    !e.length && /* @__PURE__ */ n("p", { style: { ...h, margin: 0 }, children: "还没有更新记录。明天 07:00 的定时任务会写下第一条。" }),
    e.map((l, a) => /* @__PURE__ */ r("details", { open: a === 0, style: { padding: "8px 0", borderTop: `1px solid ${t.border}` }, children: [
      /* @__PURE__ */ r("summary", { style: { cursor: "pointer", fontSize: 13.5, lineHeight: 1.55, color: t.text, listStyle: "none" }, children: [
        /* @__PURE__ */ n("span", { style: { ...h, marginRight: 8 }, children: P(l.at) }),
        l.summary,
        /* @__PURE__ */ r("span", { style: { ...h, marginLeft: 6 }, children: [
          (l.changes || []).length,
          " 处变化"
        ] })
      ] }),
      (l.changes || []).length > 0 && /* @__PURE__ */ n("ul", { style: { ...h, margin: "6px 0 0", paddingLeft: 18 }, children: l.changes.map((s, i) => /* @__PURE__ */ n("li", { children: s }, i)) })
    ] }, a))
  ] });
}
function bn({ p: e, log: l, level: a }) {
  var i;
  if (!e) return /* @__PURE__ */ n("p", { style: h, children: "画像还没有生成。" });
  const s = e.areas || {};
  return /* @__PURE__ */ r("div", { style: { display: "grid", gap: 14 }, children: [
    /* @__PURE__ */ r("div", { style: { ...A, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }, children: [
      /* @__PURE__ */ n("span", { style: { ...h, marginRight: 4 }, children: "探索档位" }),
      /* @__PURE__ */ r(W, { color: t.accent, children: [
        /* @__PURE__ */ n(ue, { size: 12 }),
        a,
        " / 5 · ",
        (i = te[a]) == null ? void 0 : i.label
      ] }),
      /* @__PURE__ */ n("span", { style: { ...h, marginRight: 12 }, children: "（在「设置」里调）" }),
      /* @__PURE__ */ n("span", { style: { ...h, marginRight: 4 }, children: "领域" }),
      Object.entries(s).map(([c, m]) => /* @__PURE__ */ r(W, { color: le[c] || t.muted, children: [
        m.explore ? "探索 · " : "",
        m.label
      ] }, c))
    ] }),
    /* @__PURE__ */ n(mn, { log: l }),
    /* @__PURE__ */ r("div", { style: { display: "grid", gap: 14, alignItems: "start", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }, children: [
      /* @__PURE__ */ n(se, { title: "已掌握", hint: "做得好的事。卡片从这里搭桥，不再推。", color: t.ok, items: e.mastered || [], labels: s }),
      /* @__PURE__ */ n(se, { title: "正在学", hint: "最近在问、刚开始做的事。每日卡片主要从这里出。", color: t.accent, items: e.learning || [], labels: s }),
      /* @__PURE__ */ n(se, { title: "太远", hint: "眼下用不上，暂时不推。", color: t.muted, items: e.far || [], labels: s })
    ] })
  ] });
}
function Sn() {
  var V, Z, X, E, j, U, H;
  const e = Ae(), l = Le(), [a, s] = v("today"), [i, c] = v(null), [m, w] = v(""), [d, f] = v(!1), [b, p] = v(null), u = yn(e), k = O(async () => {
    var g, T;
    f(!0);
    try {
      const S = await e.get(qe);
      G = ((g = S == null ? void 0 : S.paths) == null ? void 0 : g.app_root) || G, J = ((T = S == null ? void 0 : S.paths) == null ? void 0 : T.data_dir) || J, c(S), w("");
    } catch (S) {
      w(String((S == null ? void 0 : S.message) || S));
    } finally {
      f(!1);
    }
  }, [e]), z = O(async (g, T, S) => {
    try {
      const R = await e.post(Qe, { item_id: g, kind: T });
      if (R && R.ok === !1) throw new Error(R.error || "记录失败");
      const ie = { read: "unread", unread: "read", useful: "unuseful", unuseful: "useful" };
      p({ msg: ln[T] || "已记录", undo: S === void 0 ? () => z(g, ie[T], "") : void 0 });
    } catch (R) {
      p({ msg: `记录失败：${String((R == null ? void 0 : R.message) || R)}` });
    }
    k();
  }, [e, k]);
  K(() => {
    if (k(), (l == null ? void 0 : l.active) === !1) return;
    const g = setInterval(k, rn);
    return () => clearInterval(g);
  }, [k, l == null ? void 0 : l.active]), K(() => {
    if (!b) return;
    const g = setTimeout(() => p(null), 6e3);
    return () => clearTimeout(g);
  }, [b]);
  const y = (i == null ? void 0 : i.today) || null, C = (y == null ? void 0 : y.items) || [], D = (i == null ? void 0 : i.profile) || null, B = (D == null ? void 0 : D.areas) || {}, Y = async () => {
    try {
      await u.run(() => {
        k(), p({ msg: "新的一批到了" });
      }), p({ msg: "正在生成新的一批，通常要几分钟。完成后会自动显示。" });
    } catch (g) {
      p({ msg: `启动失败：${String((g == null ? void 0 : g.message) || g)}` });
    }
  }, N = C.filter((g) => g.read_at).length, ae = C.filter((g) => g.useful_at).length, q = C.filter((g) => g.kind === "explore").length, Q = on(e, ((V = i == null ? void 0 : i.chat) == null ? void 0 : V.slot) || "", !!((Z = i == null ? void 0 : i.chat) != null && Z.setup), (g) => p({ msg: g })), M = (g) => Q.open({ ...g, date: g.date || (y == null ? void 0 : y.date) });
  return /* @__PURE__ */ r("div", { style: { height: "100%", display: "flex", minHeight: 0, color: t.text }, children: [
    /* @__PURE__ */ n("div", { style: { flex: 1, minWidth: 0, overflowY: "auto" }, children: /* @__PURE__ */ r("div", { className: "zpd-page", style: { display: "grid", gap: 16, alignContent: "start", padding: "22px 26px 40px", maxWidth: 1400, margin: "0 auto" }, children: [
      /* @__PURE__ */ r("div", { style: { ...A, padding: "22px 24px", background: `linear-gradient(135deg, ${I("#30a46c", 12)}, ${I("#4f7bf7", 12)})` }, children: [
        /* @__PURE__ */ r("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ n(De, { size: 20, color: "#30a46c" }),
          /* @__PURE__ */ n("h1", { style: { margin: 0, fontSize: 20, fontWeight: 700, color: t.strong }, children: "ZPD Daily" }),
          /* @__PURE__ */ r("span", { style: h, children: [
            y ? `${Te(y.date)}${y.batch > 1 ? ` 第 ${y.batch} 批` : ""} · 更新于 ${P(y.generated_at)}` : "",
            (X = u.job) != null && X.next_run_ts ? ` · 下次定时 ${P(new Date(u.job.next_run_ts * 1e3).toISOString())}` : ""
          ] }),
          /* @__PURE__ */ r("span", { style: { marginLeft: "auto", display: "flex", gap: 8 }, children: [
            /* @__PURE__ */ r(_, { onClick: Y, color: t.ok, title: "再生成一批新卡片", active: u.running, children: [
              u.running ? /* @__PURE__ */ n(de, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ n(ge, { size: 14 }),
              u.running ? "生成中…" : "再来一批"
            ] }),
            /* @__PURE__ */ r(_, { onClick: () => Q.open(null), color: t.accent, title: "打开 ZPD 学习对话", children: [
              /* @__PURE__ */ n(Ee, { size: 14 }),
              "提问"
            ] }),
            /* @__PURE__ */ r(_, { onClick: k, color: t.accent, title: "重新读取", children: [
              /* @__PURE__ */ n(xe, { size: 14, style: { animation: d ? "spin 1s linear infinite" : void 0 } }),
              "重新读取"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ r("p", { style: { margin: "10px 0 0", fontSize: 14.5, lineHeight: 1.7, color: t.strong }, children: [
          "每批 ",
          ((E = i == null ? void 0 : i.settings) == null ? void 0 : E.cards) ?? 3,
          " 张卡片，直接写出原文里对你是新的部分，不用打开原文也能读完。读完点「已读」，觉得有用点「有用」，以后会多推这一类；看完还想要，点「再来一批」。",
          C.length > 0 && ` 今天 ${C.length} 张（探索 ${q} 张），已读 ${N} 张，有用 ${ae} 张。`
        ] }),
        (y == null ? void 0 : y.note) && /* @__PURE__ */ n("p", { style: { ...h, margin: "6px 0 0" }, children: y.note })
      ] }),
      /* @__PURE__ */ r("div", { style: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ n(sn, { value: a, onChange: s }),
        m && /* @__PURE__ */ r(W, { color: t.danger, children: [
          "读取失败：",
          m
        ] })
      ] }),
      a === "today" && (C.length ? /* @__PURE__ */ r("div", { style: { display: "grid", gap: 16 }, children: [
        C.map((g) => /* @__PURE__ */ n(Ie, { it: g, labels: B, onAsk: M, onMark: (T, S) => z(T, S) }, g.id)),
        /* @__PURE__ */ r("div", { style: { ...A, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", justifyContent: "center", textAlign: "center", padding: "22px 24px", borderStyle: "dashed" }, children: [
          /* @__PURE__ */ r("span", { style: { fontSize: 14, color: t.strong }, children: [
            N >= C.length ? "这一批都读完了。" : `这一批还有 ${C.length - N} 张没读。`,
            (y == null ? void 0 : y.batch) > 1 ? ` 今天第 ${y.batch} 批。` : ""
          ] }),
          /* @__PURE__ */ r(_, { color: t.accent, title: "按当前画像、探索档位和每批条数再生成一批", onClick: Y, active: u.running, children: [
            u.running ? /* @__PURE__ */ n(de, { size: 14, style: { animation: "spin 1s linear infinite" } }) : /* @__PURE__ */ n(xe, { size: 14 }),
            u.running ? "正在生成新的一批…" : "再来一批"
          ] }),
          /* @__PURE__ */ r("span", { style: h, children: [
            "当前探索档位 ",
            ((j = i == null ? void 0 : i.settings) == null ? void 0 : j.explore_level) ?? 3,
            "/5，每批 ",
            ((U = i == null ? void 0 : i.settings) == null ? void 0 : U.cards) ?? 3,
            " 张，前面几批会留在「历史」里。"
          ] })
        ] })
      ] }) : i ? D ? /* @__PURE__ */ n("p", { style: h, children: "今天的卡片还没有生成。可以等下一次定时运行，或在「设置」里点「现在生成一次」。" }) : /* @__PURE__ */ r("div", { style: { ...A, display: "grid", gap: 10 }, children: [
        /* @__PURE__ */ n("h3", { style: { margin: 0, fontSize: 16, color: t.strong }, children: "第一次使用" }),
        /* @__PURE__ */ n("p", { style: { margin: 0, fontSize: 14, lineHeight: 1.7, color: t.strong }, children: "先在「设置」里写下你的工作和本职领域，选好推送时间和探索档位，再点「现在生成一次」。定时 agent 会据此建立你的学习画像，并给出第一批卡片。" }),
        /* @__PURE__ */ n("div", { children: /* @__PURE__ */ r(_, { color: t.accent, title: "去设置", onClick: () => s("settings"), children: [
          /* @__PURE__ */ n(Ce, { size: 14 }),
          "去设置"
        ] }) })
      ] }) : /* @__PURE__ */ n("p", { style: h, children: "读取中…" })),
      a === "history" && /* @__PURE__ */ n(pn, { items: (i == null ? void 0 : i.history) || [], labels: B, onAsk: M, onMark: (g, T) => z(g, T) }),
      a === "profile" && /* @__PURE__ */ n(bn, { p: D, log: (i == null ? void 0 : i.profile_log) || [], level: ((H = i == null ? void 0 : i.settings) == null ? void 0 : H.explore_level) ?? 3 }),
      a === "settings" && i && /* @__PURE__ */ n(fn, { api: e, cron: u, settings: i.settings || {}, onSaved: k, notify: (g) => p({ msg: g }) })
    ] }) }),
    b && /* @__PURE__ */ r("div", { role: "status", style: {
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
      color: t.strong,
      background: "var(--bg-elevated, var(--bg, #fff))",
      border: `1px solid ${t.border}`,
      boxShadow: "0 8px 24px rgba(0,0,0,.18)"
    }, children: [
      /* @__PURE__ */ n("span", { children: b.msg }),
      b.undo && /* @__PURE__ */ r(_, { color: t.accent, title: "撤销", onClick: () => {
        const g = b.undo;
        p(null), g();
      }, children: [
        /* @__PURE__ */ n(je, { size: 13 }),
        "撤销"
      ] })
    ] }),
    /* @__PURE__ */ n("style", { children: "@keyframes spin{to{transform:rotate(360deg)}} details>summary::-webkit-details-marker{display:none} .zpd-page{container-type:inline-size} .zpd-body{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);column-gap:32px} @container (max-width:820px){.zpd-body{grid-template-columns:minmax(0,1fr)}}" })
  ] });
}
export {
  Sn as default
};
