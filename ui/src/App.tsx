import * as SDK from '@kirocrew/app-sdk'
import { useAppApi, useAppInfo, useChatLauncher } from '@kirocrew/app-sdk'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import {
  Check, ChevronDown, Compass, ExternalLink, FlaskConical, GraduationCap, HelpCircle, History, Layers,
  Lightbulb, Loader2, MessageCircleQuestion, MessagesSquare, RefreshCw,
  Sparkles, Star, Target, Telescope, Undo2, Footprints, X, ThumbsDown, ScrollText, Settings, Play, CalendarClock, Save, BookMarked,
} from 'lucide-react'

type Any = Record<string, any>

const API = '/apps/zpd-daily/api/state'
const FB_API = '/apps/zpd-daily/api/feedback'
const CHAT_API = '/apps/zpd-daily/api/chat'
// One dedicated chat for every ZPD question. POST /api/chat/slots with a name
// returns the existing slot when it is already there.
const CHAT_NAME = 'zpd-daily-chat'
/* ---------- language: settings.language, else the Kiro Crew UI language ---------- */
type Lang = 'zh' | 'en'
let LANG: Lang = 'zh'
function hostLang(): Lang {
  let loc = ''
  try { loc = (SDK as any).activeLocale?.() || '' } catch { /* older host */ }
  if (!loc && typeof navigator !== 'undefined') loc = navigator.language || ''
  return loc.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}
const L = (zh: string, en: string) => (LANG === 'en' ? en : zh)
const LOCALE = () => (LANG === 'en' ? 'en-US' : 'zh-CN')
const CHAT_TITLE = 'ZPD Daily'
const SETTINGS_API = '/apps/zpd-daily/api/settings'
const CRONS = '/api/crons'
const CRON_NAME = 'zpd-daily/daily-refresh'
// paths come from the backend, so the app works wherever it is installed
let APP_DIR = ''
let DATA_DIR = ''
const setupMsg = () => L(`这是 ZPD Daily 的专用学习对话。以后这里的每个问题都请先读 ${APP_DIR}/scripts/CHAT_GUIDE.md 并照做（APP=${APP_DIR}，DATA=${DATA_DIR}）：按 ${DATA_DIR}/profile.json 里的学习画像调整解释深浅，已掌握的不再解释。读完回一句「好的」即可。`, `This is the dedicated ZPD Daily learning chat. For every question here, first read ${APP_DIR}/scripts/CHAT_GUIDE.md and follow it (APP=${APP_DIR}, DATA=${DATA_DIR}): adjust the depth to the learner profile in ${DATA_DIR}/profile.json and do not re-explain what is already mastered. Reply "OK" once you have read it.`)
const POLL_MS = 5 * 60_000
const TZ = 'Asia/Shanghai'

/* theme variables, so light and dark both work */
const C = {
  text: 'var(--text, #1f2328)',
  strong: 'var(--text-strong, var(--text, #111))',
  muted: 'var(--muted, #6b7280)',
  border: 'var(--border, rgba(127,127,127,.18))',
  card: 'var(--card, var(--bg-elevated, transparent))',
  hover: 'var(--bg-hover, rgba(127,127,127,.08))',
  accent: 'var(--accent, #4f7bf7)',
  danger: 'var(--danger, #e5484d)',
  warn: 'var(--warn, #f5a524)',
  ok: 'var(--ok, #30a46c)',
  info: 'var(--info, #3e93de)',
}
const tint = (c: string, pct = 14) => `color-mix(in srgb, ${c} ${pct}%, transparent)`
const card: CSSProperties = {
  background: C.card, color: C.text, border: `1px solid ${C.border}`,
  borderRadius: 16, padding: '18px 20px', minWidth: 0,
}
const small: CSSProperties = { fontSize: 12, color: C.muted, lineHeight: 1.5 }

// exploration fields are fixed; a user's own work areas get a stable color from their key
const PALETTE = ['#8b5cf6', '#f59e0b', '#3e93de', '#30a46c', '#ec4899', '#e5484d', '#14b8a6', '#a16207', '#7c3aed', '#0891b2']
const AREA_COLOR: Record<string, string> = new Proxy({
  research: '#6366f1', classics: '#b45309', systems: '#0ea5e9', strategy: '#d97706', economics: '#059669',
  learning: '#db2777', industry: '#64748b',
} as Record<string, string>, {
  get: (t, k: string) => t[k] || (k ? PALETTE[[...k].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % PALETTE.length] : undefined),
})

// two independent marks per card; 有用 also counts as 已读
const MARKS = {
  read: { on: 'read', off: 'unread', get label() { return L('已读', 'Read') }, icon: <Check size={14} />, color: C.ok, get hint() { return L('标记已读，阅读记录会留在历史里', 'Mark as read; it stays in your reading history') } },
  useful: { on: 'useful', off: 'unuseful', get label() { return L('有用', 'Useful') }, icon: <Star size={14} />, color: C.warn, get hint() { return L('标记有用：以后多推这一类，并接着讲这个主题', 'Mark as useful: more like this, and a follow-up on the topic') } },
  dislike: { on: 'dislike', off: 'undislike', get label() { return L('不感兴趣', 'Not interested') }, icon: <ThumbsDown size={14} />, color: C.muted, get hint() { return L('不感兴趣：记为一次推荐失败，以后避开这一类', 'Not interested: logged as a missed recommendation; similar ones are avoided') } },
} as const
const TOAST = (k: string) => ({
  read: L('已标记已读', 'Marked as read'), unread: L('已取消已读', 'Marked as unread'),
  useful: L('已标记有用，以后会多推这一类', 'Marked as useful; you will get more like this'), unuseful: L('已取消有用', 'No longer marked useful'),
  dislike: L('已记为不感兴趣，以后会避开这一类', 'Marked not interested; similar ones will be avoided'), undislike: L('已取消不感兴趣', 'No longer marked not interested'),
} as Record<string, string>)[k]

function fmtTime(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return String(iso)
  return d.toLocaleString(LOCALE(), { timeZone: TZ, month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
}
function dayLabel(day?: string): string {
  if (!day) return ''
  const d = new Date(`${day}T12:00:00+08:00`)
  if (isNaN(d.getTime())) return day
  return d.toLocaleDateString(LOCALE(), { timeZone: TZ, month: 'long', day: 'numeric', weekday: 'short' })
}

function Pill({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 9px', borderRadius: 999,
      fontSize: 11.5, fontWeight: 600, whiteSpace: 'nowrap', color, background: tint(color, 14),
    }}>{children}</span>
  )
}

function Btn({ onClick, active, color, title, children }: {
  onClick: () => void; active?: boolean; color: string; title: string; children: ReactNode
}) {
  const [h, setH] = useState(false)
  return (
    <button type="button" onClick={onClick} title={title} aria-label={title} aria-pressed={active}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 13px', borderRadius: 10,
        fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: active ? 650 : 500,
        border: `1px solid ${active || h ? color : C.border}`,
        background: active ? tint(color, 18) : h ? tint(color, 8) : 'transparent',
        color: active || h ? color : C.text, transition: 'background .15s, border-color .15s',
      }}>{children}</button>
  )
}

function Block({ icon, label, color, children }: { icon: ReactNode; label: string; color: string; children: ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '22px 1fr', gap: 8, alignItems: 'start' }}>
      <span style={{ width: 22, height: 22, borderRadius: 7, display: 'grid', placeItems: 'center', color, background: tint(color, 14), marginTop: 1 }}>{icon}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ ...small, fontWeight: 600, color }}>{label}</div>
        <div style={{ fontSize: 14, lineHeight: 1.65, color: C.strong }}>{children}</div>
      </div>
    </div>
  )
}

function Card({ it, labels, onMark, onAsk }: {
  it: Any; labels: Any; onMark: (id: string, kind: string) => void; onAsk: (it: Any) => void
}) {
  const color = AREA_COLOR[it.area] || (C.accent as string)
  const [showCheck, setShowCheck] = useState(false)
  const explore = it.kind === 'explore'
  const points: string[] = Array.isArray(it.points) ? it.points : []
  const legacy = !points.length // a v0.1 card from history
  const read = !!it.read_at
  const useful = !!it.useful_at
  const side = [
    it.lasting && <Block key="ls" icon={<BookMarked size={13} />} label={L('为什么经得起时间', 'Why it has lasted')} color={C.info as string}>{it.lasting}</Block>,
    it.example && <Block key="ex" icon={<Lightbulb size={13} />} label={L('原文里的例子', 'Example from the source')} color={C.warn as string}>{it.example}</Block>,
    explore && it.bridge && <Block key="br" icon={<Compass size={13} />} label={L('和你的工作有什么关系', 'Why it matters for your work')} color={color}>{it.bridge}</Block>,
    it.known && <Block key="kn" icon={<Footprints size={13} />} label={L('你已经会的', 'What you already know')} color={C.muted as string}>{it.known}</Block>,
    legacy && it.next_step && <Block key="ns" icon={<Sparkles size={13} />} label={L('新的一步', 'The next step')} color={color}>{it.next_step}</Block>,
    it.try && <Block key="tr" icon={<FlaskConical size={13} />} label={L('动手试试（30 分钟内）', 'Try it (under 30 min)')} color={C.ok as string}>{it.try}</Block>,
  ].filter(Boolean)
  return (
    <article style={{ ...card, display: 'grid', gap: 14, borderLeft: `4px solid ${color}`, padding: '20px 24px', opacity: read && !useful ? 0.92 : 1 }}>
      <header style={{ display: 'grid', gap: 6 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <Pill color={color}>{explore ? <Telescope size={12} /> : <Target size={12} />}{it.area === 'classics' ? L('经典', 'Classic') : explore ? L('探索', 'Explore') : L('本职', 'Core')} · {it.area === 'classics' ? [it.discipline, it.year].filter(Boolean).join(' · ') : labels[it.area]?.label || it.area}</Pill>
          {it.type === 'news' && <Pill color={C.info as string}>{L('资讯', 'News')}</Pill>}
          {it.source && <span style={small}>{it.source}</span>}
          {(it.tags || []).map((t: string) => (
            <span key={t} style={{ fontSize: 11.5, padding: '1px 8px', borderRadius: 999, color: C.muted, border: `1px solid ${C.border}` }}>#{t}</span>
          ))}
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            {it.dislike_at && <Pill color={C.muted as string}><ThumbsDown size={11} />{L('不感兴趣', 'Not interested')}</Pill>}
            {useful && <Pill color={C.warn as string}><Star size={11} />{L('有用', 'Useful')}</Pill>}
            {read && <Pill color={C.ok as string}><Check size={11} />{L('已读', 'Read')} {fmtTime(it.read_at)}</Pill>}
          </span>
        </div>
        <h3 style={{ margin: 0, color: C.strong, fontSize: 17, fontWeight: 680, lineHeight: 1.45 }}>{it.title}</h3>
        {it.takeaway && (
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, fontWeight: 600, color }}>{it.takeaway}</p>
        )}
      </header>
      {(points.length > 0 || side.length > 0) && (
        <div className={points.length && side.length ? 'zpd-body' : undefined} style={{ display: 'grid', gap: 14 }}>
          {points.length > 0 && (
            <div>
              <div style={{ ...small, fontWeight: 600, marginBottom: 4 }}>{L('对你是新的', 'New to you')}</div>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 14, lineHeight: 1.65, color: C.strong }}>
                {points.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
              {it.skipped && <div style={{ ...small, marginTop: 6 }}>{it.skipped}</div>}
            </div>
          )}
          {side.length > 0 && <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>{side}</div>}
        </div>
      )}
      {showCheck && (
        <div style={{ padding: '10px 12px', borderRadius: 10, background: tint(C.accent as string, 8), fontSize: 14, lineHeight: 1.6, color: C.strong }}>
          {it.check}
        </div>
      )}
      <footer style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
        {it.id && (['read', 'useful', 'dislike'] as const).map((k) => {
          const m = MARKS[k]
          const on = k === 'read' ? read : k === 'useful' ? useful : !!it.dislike_at
          return (
            <Btn key={k} color={m.color as string} title={on ? L(`取消${m.label}`, `Undo ${m.label}`) : m.hint} active={on}
              onClick={() => onMark(it.id, on ? m.off : m.on)}>
              {m.icon}{m.label}
            </Btn>
          )
        })}
        {it.check && (
          <button type="button" onClick={() => setShowCheck((v) => !v)} aria-expanded={showCheck}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: 0, background: 'transparent', padding: '0 4px', cursor: 'pointer', color: C.accent, fontSize: 13 }}>
            <HelpCircle size={14} />{showCheck ? L('收起自测题', 'Hide self-check') : L('看自测题', 'Self-check')}
          </button>
        )}
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <a href={it.link} target="_blank" rel="noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: C.muted, fontSize: 12.5, textDecoration: 'none' }}>
            <ExternalLink size={13} />{L(`原文（可选${it.read_min ? `，约 ${it.read_min} 分钟` : ''}）`, `Source (optional${it.read_min ? `, about ${it.read_min} min` : ''})`)}
          </a>
          <button type="button" onClick={() => onAsk(it)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: `1px solid ${C.border}`, borderRadius: 9, height: 30, padding: '0 11px', background: 'transparent', cursor: 'pointer', color: C.accent, fontSize: 12.5 }}>
            <MessageCircleQuestion size={14} />{L('问这张卡', 'Ask about this')}
          </button>
        </span>
      </footer>
    </article>
  )
}

/* ---------- ZPD chat ---------- */
function cardContext(it: Any): string {
  const lines = [
    L(`关于 ZPD Daily 卡片「${it.title}」（${it.date || ''} ${it.kind === 'explore' ? '探索' : '本职'}，area: ${it.area}，topic_id: ${it.topic_id}）`,
      `About the ZPD Daily card "${it.title}" (${it.date || ''} ${it.kind === 'explore' ? 'explore' : 'core'}, area: ${it.area}, topic_id: ${it.topic_id})`),
    it.takeaway && `${L('结论', 'Takeaway')}: ${it.takeaway}`,
    ...(Array.isArray(it.points) ? it.points.map((p: string) => `- ${p}`) : []),
    it.example && `${L('例子', 'Example')}: ${it.example}`,
    it.bridge && `${L('和工作的关系', 'Why it matters')}: ${it.bridge}`,
    `${L('原文', 'Source')}: ${it.link}`,
  ]
  return lines.filter(Boolean).join('\n')
}

function askText(question: string, it: Any | null): string {
  const head = L(`【ZPD Daily 提问】请按 ${APP_DIR}/scripts/CHAT_GUIDE.md 回答，深浅按 ${DATA_DIR}/profile.json 的画像。`, `[ZPD Daily question] Answer per ${APP_DIR}/scripts/CHAT_GUIDE.md, with depth set by the profile in ${DATA_DIR}/profile.json.`)
  return [head, it ? cardContext(it) : '', `${L('问题', 'Question')}: ${question}`].filter(Boolean).join('\n\n')
}

/** Opens the one dedicated ZPD chat as a full dashboard chat. The first open also
 * sends the setup message, so every later question there follows CHAT_GUIDE.md. */
function useZpdChat(api: any, stored: string, setupDone: boolean, notify: (m: string) => void) {
  const { openChat } = useChatLauncher()
  const slotRef = useRef(stored)
  useEffect(() => { if (stored) slotRef.current = stored }, [stored])
  const slot = useCallback(async (): Promise<string> => {
    if (slotRef.current) return slotRef.current
    const res: Any = await api.post('/api/chat/slots', { name: CHAT_NAME, title: CHAT_TITLE, agent: 'kirocrew' })
    const key = res?.key || res?.slot_key || res?.name || res?.slot?.key || ''
    if (!key) throw new Error(L('没有拿到会话 key', 'No chat key returned'))
    slotRef.current = key
    await api.post(CHAT_API, { slot: key }).catch(() => { /* remember only */ })
    return key
  }, [api])
  const open = useCallback(async (it: Any | null) => {
    try {
      const key = await slot()
      if (!setupDone) {
        // first visit: send the setup line; a card question waits as a draft after it
        openChat({ slotKey: key, message: it ? `${setupMsg()}\n\n${askText('', it)}` : setupMsg(), autoSend: !it })
        await api.post(CHAT_API, { setup: key }).catch(() => { /* ignore */ })
      } else {
        openChat(it ? { slotKey: key, message: askText('', it), autoSend: false } : { slotKey: key })
      }
      if (it) api.post(CHAT_API, { asked: `问这张卡：${it.title}`, status: 'opened', item_id: it.id || '' }).catch(() => { /* log only */ })
    } catch (e: any) {
      notify(`${L('打开学习对话失败', 'Could not open the learning chat')}: ${String(e?.message || e)}`)
    }
  }, [api, slot, setupDone, openChat, notify])
  return { open }
}

function Tabs({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const tabs = [
    { k: 'today', label: L('今日', 'Today'), icon: <Sparkles size={14} /> },
    { k: 'history', label: L('历史', 'History'), icon: <History size={14} /> },
    { k: 'profile', label: L('我的画像', 'My profile'), icon: <Layers size={14} /> },
    { k: 'settings', label: L('设置', 'Settings'), icon: <Settings size={14} /> },
  ]
  return (
    <div role="tablist" style={{ display: 'inline-flex', gap: 4, padding: 4, borderRadius: 12, border: `1px solid ${C.border}` }}>
      {tabs.map((t) => (
        <button key={t.k} role="tab" type="button" aria-selected={value === t.k} onClick={() => onChange(t.k)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 14px', borderRadius: 9,
            border: 0, cursor: 'pointer', fontSize: 13.5, fontWeight: value === t.k ? 650 : 500,
            background: value === t.k ? tint(C.accent as string, 16) : 'transparent',
            color: value === t.k ? C.accent : C.text,
          }}>{t.icon}{t.label}</button>
      ))}
    </div>
  )
}

const FILTERS = () => [
  { k: 'all', label: L('全部', 'All') }, { k: 'useful', label: L('有用', 'Useful') }, { k: 'read', label: L('已读', 'Read') }, { k: 'unread', label: L('未读', 'Unread') }, { k: 'dislike', label: L('不感兴趣', 'Not interested') },
]

function HistoryRow({ h, labels, onMark, onAsk }: { h: Any; labels: Any; onMark: (id: string, kind: string) => void; onAsk: (it: Any) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ borderTop: `1px solid ${C.border}` }}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        style={{ display: 'flex', flexWrap: 'wrap', width: '100%', gap: '6px 10px', alignItems: 'center', padding: '9px 2px', border: 0, background: 'transparent', cursor: 'pointer', color: C.text, textAlign: 'left', fontSize: 13.5 }}>
        <span style={{ width: 8, height: 8, borderRadius: 99, flexShrink: 0, background: AREA_COLOR[h.area] || C.muted }} title={labels[h.area]?.label} />
        <span style={{ flex: '1 1 260px', minWidth: 0 }}>
          <span style={{ color: C.strong, fontWeight: 600 }}>{h.title}</span>
          {h.takeaway && <span style={{ ...small, display: 'block' }}>{h.takeaway}</span>}
        </span>
        <span style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center', marginLeft: 'auto' }}>
          {h.dislike_at && <Pill color={C.muted as string}><ThumbsDown size={11} />{L('不感兴趣', 'Not interested')}</Pill>}
          {h.useful_at && <Pill color={C.warn as string}><Star size={11} />{L('有用', 'Useful')}</Pill>}
          {h.read_at ? <Pill color={C.ok as string}><Check size={11} />{L('已读', 'Read')} {fmtTime(h.read_at)}</Pill> : <span style={small}>{L('未读', 'Unread')}</span>}
          <ChevronDown size={15} color={C.muted as string} style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .15s' }} />
        </span>
      </button>
      {open && <div style={{ padding: '4px 0 14px' }}><Card it={h} labels={labels} onMark={onMark} onAsk={onAsk} /></div>}
    </div>
  )
}

function HistoryList({ items, labels, onMark, onAsk }: { items: Any[]; labels: Any; onMark: (id: string, kind: string) => void; onAsk: (it: Any) => void }) {
  const [f, setF] = useState<string>('all')
  if (!items.length) return <p style={small}>{L('还没有历史记录。', 'No history yet.')}</p>
  const keep = (h: Any) => f === 'all' || (f === 'useful' ? !!h.useful_at : f === 'read' ? !!h.read_at : f === 'dislike' ? !!h.dislike_at : !h.read_at)
  const shown = items.filter(keep)
  const days: Record<string, Any[]> = {}
  shown.forEach((h) => { (days[h.date] = days[h.date] || []).push(h) })
  const nRead = items.filter((h) => h.read_at).length
  const nUseful = items.filter((h) => h.useful_at).length
  const nDislike = items.filter((h) => h.dislike_at).length
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {FILTERS().map((x) => (
          <Btn key={x.k} color={C.accent as string} title={x.label} active={f === x.k} onClick={() => setF(x.k)}>{x.label}</Btn>
        ))}
        <span style={{ ...small, marginLeft: 'auto' }}>{L(`共 ${items.length} 张，已读 ${nRead}，有用 ${nUseful}，不感兴趣 ${nDislike}。点一行展开整张卡片。`, `${items.length} cards, ${nRead} read, ${nUseful} useful, ${nDislike} not interested. Click a row to open the full card.`)}</span>
      </div>
      {!shown.length && <p style={small}>{L('没有符合的卡片。', 'No matching cards.')}</p>}
      {Object.entries(days).map(([day, list]) => (
        <section key={day} style={card}>
          <h3 style={{ margin: '0 0 6px', fontSize: 14.5, color: C.strong }}>{dayLabel(day)}<span style={{ ...small, marginLeft: 8, fontWeight: 400 }}>{L(`${list.length} 张`, `${list.length} cards`)}</span></h3>
          {list.map((h) => <HistoryRow key={h.id} h={h} labels={labels} onMark={onMark} onAsk={onAsk} />)}
        </section>
      ))}
    </div>
  )
}

function Band({ title, hint, color, items, labels }: { title: string; hint: string; color: string; items: Any[]; labels: Any }) {
  return (
    <section style={{ ...card, borderTop: `3px solid ${color}` }}>
      <header style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
        <h3 style={{ margin: 0, fontSize: 15.5, color: C.strong }}>{title}</h3>
        <span style={{ ...small, marginLeft: 'auto' }}>{L(`${items.length} 项`, `${items.length} items`)}</span>
      </header>
      <p style={{ ...small, margin: '0 0 8px' }}>{hint}</p>
      {items.map((t) => (
        <details key={t.id} style={{ padding: '7px 0', borderTop: `1px solid ${C.border}` }}>
          <summary style={{ cursor: 'pointer', fontSize: 13.5, lineHeight: 1.55, color: C.text, listStyle: 'none' }}>
            {t.area && <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 99, marginRight: 8, background: AREA_COLOR[t.area] || C.muted }} title={labels[t.area]?.label} />}
            {t.topic}
            {t.progress ? <span style={{ ...small, marginLeft: 6 }}>{L(`已读 ${t.progress} 次`, `read ${t.progress}×`)}</span> : null}
          </summary>
          <ul style={{ ...small, margin: '6px 0 0', paddingLeft: 18 }}>
            {(t.evidence || []).map((e: string, i: number) => <li key={i}>{e}</li>)}
          </ul>
        </details>
      ))}
    </section>
  )
}

/* ---------- settings ---------- */
const LEVELS = [
  { n: 0, get label() { return L('完全利用', 'Pure exploit') }, explore: 0, fresh: 0 },
  { n: 1, get label() { return L('以利用为主', 'Mostly exploit') }, explore: 1 / 3, fresh: 0 },
  { n: 2, get label() { return L('利用多于探索', 'Lean exploit') }, explore: 1 / 3, fresh: 1 / 3 },
  { n: 3, get label() { return L('探索多于利用', 'Lean explore') }, explore: 2 / 3, fresh: 2 / 3 },
  { n: 4, get label() { return L('以探索为主', 'Mostly explore') }, explore: 2 / 3, fresh: 1 },
  { n: 5, get label() { return L('完全探索', 'Pure explore') }, explore: 1, fresh: 1 },
]
// same rounding as refresh.py, so the page says exactly what commit will accept
const share = (f: number, n: number) => Math.floor(f * n + 0.5)
function levelHint(level: number, n: number): string {
  const l = LEVELS[level]
  const e = share(l.explore, n), z = n - e, f = share(l.fresh, n)
  return L(`每批 ${n} 张：本职 ${z} 张、探索 ${e} 张${f ? `，至少 ${f} 张是画像里没有的新主题` : '，接着讲你正在学和标了「有用」的主题'}`,
    `${n} per batch: ${z} core, ${e} explore${f ? `, at least ${f} on topics new to your profile` : ', continuing what you are learning and marked useful'}`)
}
const DAYS = [
  ['mon', '一', 'Mo'], ['tue', '二', 'Tu'], ['wed', '三', 'We'], ['thu', '四', 'Th'], ['fri', '五', 'Fr'], ['sat', '六', 'Sa'], ['sun', '日', 'Su'],
] as const
const CRON_DOW: Record<string, string> = { mon: 'MON', tue: 'TUE', wed: 'WED', thu: 'THU', fri: 'FRI', sat: 'SAT', sun: 'SUN' }
function cronExpr(days: string[], time: string): string {
  const [h, m] = time.split(':').map((x) => parseInt(x, 10))
  const dow = days.length === 7 ? '*' : DAYS.filter(([d]) => days.includes(d)).map(([d]) => CRON_DOW[d]).join(',')
  return `${m} ${h} * * ${dow}`
}
function browserTz(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch { return '' }
}
const input: CSSProperties = {
  width: '100%', boxSizing: 'border-box', borderRadius: 10, border: `1px solid ${C.border}`, padding: '8px 10px',
  fontSize: 13.5, lineHeight: 1.5, background: 'transparent', color: C.text, fontFamily: 'inherit',
}

function useCronJob(api: any) {
  const [job, setJob] = useState<Any | null>(null)
  const [err, setErr] = useState('')
  const reload = useCallback(async () => {
    try {
      const res: Any = await api.get(CRONS)
      const jobs: Any[] = res?.jobs || []
      setJob(jobs.find((j) => j.name === CRON_NAME) || jobs.find((j) => j.app === 'zpd-daily') || null)
      setErr('')
    } catch (e: any) {
      setErr(String(e?.message || e))
    }
  }, [api])
  useEffect(() => { reload() }, [reload])
  const [starting, setStarting] = useState(false)
  const running = starting || !!job?.is_running
  // while a run is going, re-read the job every 10 s; onDone fires once it stops
  const doneRef = useRef<(() => void) | null>(null)
  const wasRunning = useRef(false)
  useEffect(() => {
    if (running) wasRunning.current = true
    else if (wasRunning.current) { wasRunning.current = false; doneRef.current?.() }
    if (!running) return
    const t = setInterval(reload, 10_000)
    return () => clearInterval(t)
  }, [running, reload])
  const run = useCallback(async (onDone?: () => void) => {
    if (!job) throw new Error(err || L('没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。', "This app's scheduled job was not found. Approve the new permissions on the app's detail page, then try again."))
    setStarting(true)
    try {
      await api.post(`${CRONS}/${encodeURIComponent(job.id)}/run`, {})
      doneRef.current = onDone || null
      setTimeout(async () => { await reload(); setStarting(false) }, 4000)
    } catch (e) {
      setStarting(false)
      throw e
    }
  }, [api, job, err, reload])
  return { job, err, reload, running, run }
}

function Section({ icon, title, hint, children }: { icon: ReactNode; title: string; hint?: string; children: ReactNode }) {
  return (
    <section style={{ ...card, display: 'grid', gap: 12 }}>
      <header style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ alignSelf: 'center', display: 'grid', color: C.accent }}>{icon}</span>
        <h3 style={{ margin: 0, fontSize: 15.5, color: C.strong }}>{title}</h3>
        {hint && <span style={small}>{hint}</span>}
      </header>
      {children}
    </section>
  )
}

function SettingsPage({ api, cron, settings, onSaved, notify }: {
  api: any; cron: ReturnType<typeof useCronJob>; settings: Any; onSaved: () => void; notify: (m: string) => void
}) {
  const sc = settings?.schedule || {}
  const [level, setLevel] = useState<number>(settings?.explore_level ?? 3)
  const [cards, setCards] = useState<number>(settings?.cards ?? 3)
  const [lang, setLang] = useState<string>(settings?.language || 'auto')
  const [classic, setClassic] = useState<number>(settings?.classic ?? 1)
  const [newsMax, setNewsMax] = useState<number>(settings?.news_max ?? 0)
  const [pause, setPause] = useState<boolean>(settings?.pause_when_unread ?? true)
  const [tagList, setTagList] = useState<Any[]>(settings?.tags || [])
  const [tagText, setTagText] = useState('')
  const [days, setDays] = useState<string[]>(sc.days || DAYS.map(([d]) => d))
  const [time, setTime] = useState<string>(sc.time || '07:00')
  const [name, setName] = useState<string>(settings?.name || '')
  const [role, setRole] = useState<string>(settings?.role || '')
  const [curious, setCurious] = useState<string>(settings?.curious || '')
  const [style, setStyle] = useState<string>(settings?.style || '')
  const [notesDir, setNotesDir] = useState<string>(settings?.notes_dir || '')
  const [terms, setTerms] = useState<string>((settings?.search_terms || []).join('，'))
  const [areas, setAreas] = useState<string>((settings?.areas || []).map((a: Any) => `${a.label}：${(a.keywords || []).join('，')}`).join('\n'))
  const [busy, setBusy] = useState('')
  const split = (t: string) => t.split(/[,，、;；]/).map((x) => x.trim()).filter(Boolean)
  const save = async (what: string, body: Any) => {
    setBusy(what)
    try {
      const r: Any = await api.post(SETTINGS_API, body)
      if (r && r.ok === false) throw new Error(r.error || L('保存失败', 'Save failed'))
      onSaved()
      return true
    } catch (e: any) {
      notify(`${L('保存失败', 'Save failed')}: ${String(e?.message || e)}`)
      return false
    } finally {
      setBusy('')
    }
  }
  const saveLevel = async (n: number) => {
    setLevel(n)
    if (await save('level', { explore_level: n })) notify(L(`探索档位改为 ${n}：${LEVELS[n].label}。下一次推荐开始生效。`, `Exploration set to ${n}: ${LEVELS[n].label}. Applies from the next batch.`))
  }
  const saveTags = async (next: Any[], drop: string[] = []) => {
    const prev = tagList
    setTagList(next)
    const ok = await save('tags', { tags: next.filter((t) => t.by === 'user').map((t) => ({ name: t.name, kind: t.kind })), drop_agent_tags: drop })
    if (!ok) setTagList(prev)
  }
  const addTag = (kind: 'like' | 'avoid') => {
    const names = split(tagText).slice(0, 10)
    if (!names.length) return
    const low = new Set(names.map((n) => n.toLowerCase()))
    saveTags([...tagList.filter((t) => !low.has(String(t.name).toLowerCase())), ...names.map((name) => ({ name, kind, by: 'user' }))])
    setTagText('')
  }
  const removeTag = (t: Any) => saveTags(tagList.filter((x) => x !== t), t.by === 'user' ? [] : [t.name])
  const keepTag = (t: Any) => saveTags(tagList.map((x) => (x === t ? { name: t.name, kind: t.kind, by: 'user' } : x)))
  const saveNews = async (n: number) => {
    setNewsMax(n)
    if (await save('news', { news_max: n })) notify(L(`每批最多 ${n} 张资讯。下一批开始生效。`, `At most ${n} news card(s) per batch from the next batch.`))
  }
  const saveClassic = async (n: number) => {
    setClassic(n)
    if (await save('classic', { classic: n })) notify(L(`每批至少 ${n} 张经典理论。下一批开始生效。`, `At least ${n} classic theory card(s) per batch from the next batch.`))
  }
  const saveLang = async (v: string) => {
    setLang(v)
    await save('lang', { language: v })
  }
  const saveCards = async (n: number) => {
    setCards(n)
    if (await save('cards', { cards: n })) notify(L(`每批改为 ${n} 张。下一批开始生效。`, `${n} cards per batch from the next batch.`))
  }
  const saveSchedule = async () => {
    if (!days.length) { notify(L('至少选一天', 'Pick at least one day')); return }
    setBusy('schedule')
    const tz = browserTz()
    try {
      if (!cron.job) throw new Error(L('没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。', "This app's scheduled job was not found. Approve the new permissions on the app's detail page, then try again."))
      await api.patch(`${CRONS}/${encodeURIComponent(cron.job.id)}`, { cron: cronExpr(days, time), timezone: tz })
      await save('schedule', { schedule: { days, time, timezone: tz, job_id: cron.job.id } })
      await cron.reload()
      notify(L('定时已更新', 'Schedule updated'))
    } catch (e: any) {
      notify(`${L('定时更新失败', 'Schedule update failed')}: ${String(e?.message || e)}`)
    } finally {
      setBusy('')
    }
  }
  const runNow = async () => {
    try {
      await api.post('/apps/zpd-daily/api/force', {})
      await cron.run(onSaved)
      notify(L('已开始生成，完成后新卡片会出现在「今日」', 'Generating. New cards will appear in Today when done.'))
    } catch (e: any) {
      notify(`${L('启动失败', 'Could not start')}: ${String(e?.message || e)}`)
    }
  }
  const saveProfile = async () => {
    const parsed = areas.split('\n').map((line) => line.trim()).filter(Boolean).map((line, i) => {
      const [label, kw = ''] = line.split(/[:：]/)
      const key = (label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `area${i + 1}`).slice(0, 24)
      return { key, label: label.trim(), keywords: split(kw) }
    })
    if (await save('profile', { name, role, curious, style, notes_dir: notesDir, search_terms: split(terms), areas: parsed })) notify(L('已保存。画像会在下一次定时运行时按这些信息更新。', 'Saved. Your profile will be updated from this on the next run.'))
  }
  const next = cron.job?.next_run_ts ? fmtTime(new Date(cron.job.next_run_ts * 1000).toISOString()) : ''
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <Section icon={<Telescope size={16} />} title={L('探索与利用', 'Explore vs. exploit')} hint={L('像强化学习一样：利用是接着讲你在学的，探索是带你去没去过的地方。', 'As in reinforcement learning: exploit builds on what you are learning; explore takes you somewhere new.')}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 8 }} role="radiogroup" aria-label={L('探索档位', 'Exploration level')}>
          {LEVELS.map((l) => {
            const on = l.n === level
            return (
              <button key={l.n} type="button" role="radio" aria-checked={on} onClick={() => saveLevel(l.n)} disabled={!!busy}
                style={{
                  display: 'grid', gap: 4, padding: '10px 8px', borderRadius: 12, cursor: 'pointer', textAlign: 'center',
                  border: `1px solid ${on ? C.accent : C.border}`, background: on ? tint(C.accent as string, 16) : 'transparent', color: on ? C.accent : C.text,
                }}>
                <span style={{ fontSize: 20, fontWeight: 750 }}>{l.n}</span>
                <span style={{ fontSize: 12, fontWeight: 600 }}>{l.label}</span>
              </button>
            )
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', ...small }}><span>{L('← 利用（exploitation）', '← Exploitation')}</span><span>{L('探索（exploration）→', 'Exploration →')}</span></div>
        <p style={{ margin: 0, fontSize: 14, color: C.strong }}>{L(`当前 ${level} 档：${levelHint(level, cards)}。默认 3 档。`, `Level ${level}: ${levelHint(level, cards)}. Default is 3.`)}</p>
      </Section>

      <Section icon={<Target size={16} />} title={L('兴趣标签', 'Interest tags')} hint={L('选题按这些标签走：「不感兴趣」的主题和学科一律不推。AI 也会按你的反馈和 Kiro Crew 历史自动打标签，你可以留下或删掉；你自己打的 AI 不会改。', 'Topics follow these tags: Not interested topics and fields are never pushed. The AI also tags from your feedback and Kiro Crew history; keep or remove them. The AI never changes your own tags.')}>
        {(['like', 'avoid'] as const).map((kind) => {
          const list = tagList.filter((t) => t.kind === kind)
          const color = (kind === 'like' ? C.ok : C.muted) as string
          return (
            <div key={kind} style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ ...small, width: 78, flexShrink: 0 }}>{kind === 'like' ? L('感兴趣', 'Interested') : L('不感兴趣', 'Not interested')}</span>
              {!list.length && <span style={small}>{L('（还没有）', '(none yet)')}</span>}
              {list.map((t) => (
                <span key={t.name} title={t.by === 'user' ? L('你打的标签', 'Your tag') : `${L('AI 打的标签', 'AI tag')}${t.evidence ? `：${t.evidence}` : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 28, padding: '0 6px 0 10px', borderRadius: 999, fontSize: 13,
                    color, background: tint(color, 12), border: `1px ${t.by === 'user' ? 'solid' : 'dashed'} ${tint(color, 60)}` }}>
                  {t.name}
                  {t.by !== 'user' && (
                    <button type="button" onClick={() => keepTag(t)} title={L('留下，改成我的标签', 'Keep as my tag')} disabled={!!busy}
                      style={{ border: 0, background: 'transparent', cursor: 'pointer', color, fontSize: 11, fontWeight: 700, padding: '0 2px' }}>AI ✓</button>
                  )}
                  <button type="button" onClick={() => removeTag(t)} aria-label={L(`删掉 ${t.name}`, `Remove ${t.name}`)} disabled={!!busy}
                    style={{ border: 0, background: 'transparent', cursor: 'pointer', color, display: 'grid', placeItems: 'center', padding: 2 }}><X size={12} /></button>
                </span>
              ))}
            </div>
          )
        })}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <input style={{ ...input, flex: '1 1 220px', width: 'auto' }} value={tagText} onChange={(e) => setTagText(e.target.value)}
            placeholder={L('输入标签，逗号分隔，例如：产品策略，认知科学', 'Type tags, comma-separated, e.g. product strategy, cognitive science')}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag('like') } }} />
          <Btn color={C.ok as string} title={L('加到感兴趣', 'Add to interested')} onClick={() => addTag('like')}>{L('加到感兴趣', 'Add to interested')}</Btn>
          <Btn color={C.muted as string} title={L('加到不感兴趣', 'Add to not interested')} onClick={() => addTag('avoid')}>{L('加到不感兴趣', 'Add to not interested')}</Btn>
        </div>
        <p style={{ ...small, margin: 0 }}>{L('实线是你打的，虚线是 AI 打的。点「AI ✓」留下并改成你的标签。', 'Solid: yours. Dashed: AI. Press "AI ✓" to keep one as your own.')}</p>
      </Section>

      <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', alignItems: 'stretch' }}>
        <Section icon={<Layers size={16} />} title={L('每批几张', 'Cards per batch')} hint={L('定时推送和「再来一批」都按这个数生成。默认 3 张。', 'Used by scheduled runs and More. Default is 3.')}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="radiogroup" aria-label={L('每批条数', 'Cards per batch')}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
              const on = n === cards
              return (
                <button key={n} type="button" role="radio" aria-checked={on} onClick={() => saveCards(n)} disabled={!!busy}
                  style={{ width: 44, height: 36, borderRadius: 10, cursor: 'pointer', fontSize: 14.5, fontWeight: on ? 700 : 500,
                    border: `1px solid ${on ? C.accent : C.border}`, background: on ? tint(C.accent as string, 16) : 'transparent', color: on ? C.accent : C.text }}>{n}</button>
              )
            })}
          </div>
          <p style={{ ...small, margin: 0 }}>{L('张数越多，每次生成越久。一批 5 张以上通常要 10 分钟以上。', 'More cards take longer. 5 or more usually take over 10 minutes.')}</p>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13.5, color: C.strong, cursor: 'pointer' }}>
            <input type="checkbox" checked={pause} disabled={!!busy}
              onChange={async (e) => { const v = e.target.checked; setPause(v); if (!(await save('pause', { pause_when_unread: v }))) setPause(!v) }} />
            {L('没读的卡片够一批时，定时任务先不生成新的（「再来一批」不受影响）', 'Skip scheduled runs while a batch worth of cards is unread (More still works)')}
          </label>
        </Section>
        <Section icon={<BookMarked size={16} />} title={L('经典理论', 'Classic theories')} hint={L('每批至少几张其他学科的经典理论，算在探索卡片里。默认 1 张。', 'Classic theories from other fields per batch; they count as exploration cards. Default is 1.')}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="radiogroup" aria-label={L('经典理论', 'Classic theories')}>
            {[0, 1, 2, 3].map((n) => {
              const on = n === classic
              return (
                <button key={n} type="button" role="radio" aria-checked={on} onClick={() => saveClassic(n)} disabled={!!busy}
                  style={{ width: 44, height: 36, borderRadius: 10, cursor: 'pointer', fontSize: 14.5, fontWeight: on ? 700 : 500,
                    border: `1px solid ${on ? C.accent : C.border}`, background: on ? tint(C.accent as string, 16) : 'transparent', color: on ? C.accent : C.text }}>{n}</button>
              )
            })}
          </div>
        </Section>
        <Section icon={<Lightbulb size={16} />} title={L('资讯', 'News')} hint={L('卡片默认讲广为认可、经得起时间的知识。这里设每批最多几张近期资讯（谁发布了什么）。默认 0 张。', 'Cards teach lasting, widely accepted knowledge by default. Set how many recent news cards a batch may have. Default is 0.')}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="radiogroup" aria-label={L('资讯', 'News')}>
            {[0, 1, 2, 3].map((n) => {
              const on = n === newsMax
              return (
                <button key={n} type="button" role="radio" aria-checked={on} onClick={() => saveNews(n)} disabled={!!busy}
                  style={{ width: 44, height: 36, borderRadius: 10, cursor: 'pointer', fontSize: 14.5, fontWeight: on ? 700 : 500,
                    border: `1px solid ${on ? C.accent : C.border}`, background: on ? tint(C.accent as string, 16) : 'transparent', color: on ? C.accent : C.text }}>{n}</button>
              )
            })}
          </div>
        </Section>
      </div>

      <Section icon={<CalendarClock size={16} />} title={L('什么时候推送', 'When to deliver')} hint={next ? `${L('下次运行', 'Next run')}: ${next}` : cron.job ? '' : cron.err ? `${L('读不到定时任务', 'Cannot read the scheduled job')}: ${cron.err}` : L('正在读取定时任务…', 'Reading the scheduled job…')}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ ...small, marginRight: 4 }}>{L('每周', 'Every')}</span>
          {DAYS.map(([d, zh, en]) => {
            const on = days.includes(d)
            return (
              <button key={d} type="button" aria-pressed={on} onClick={() => setDays(on ? days.filter((x) => x !== d) : [...days, d])}
                style={{ width: 36, height: 32, borderRadius: 9, cursor: 'pointer', fontSize: 13.5, fontWeight: on ? 650 : 500,
                  border: `1px solid ${on ? C.accent : C.border}`, background: on ? tint(C.accent as string, 16) : 'transparent', color: on ? C.accent : C.text }}>{L(zh, en)}</button>
            )
          })}
          <Btn color={C.muted as string} title={L('每天', 'Daily')} onClick={() => setDays(DAYS.map(([d]) => d))}>{L('每天', 'Daily')}</Btn>
          <Btn color={C.muted as string} title={L('工作日', 'Weekdays')} onClick={() => setDays(['mon', 'tue', 'wed', 'thu', 'fri'])}>{L('工作日', 'Weekdays')}</Btn>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label={L('时间', 'Time')}
            style={{ ...input, width: 120, marginLeft: 8 }} />
          <span style={small}>{browserTz()}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn color={C.accent as string} title={L('保存定时', 'Save schedule')} onClick={saveSchedule} active={busy === 'schedule'}><Save size={14} />{L('保存定时', 'Save schedule')}</Btn>
          <Btn color={C.ok as string} title={L('现在就生成一次', 'Generate now')} onClick={runNow} active={cron.running}>{cron.running ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Play size={14} />}{cron.running ? L('正在生成…', 'Generating…') : L('现在生成一次', 'Generate now')}</Btn>
        </div>
      </Section>

      <Section icon={<Layers size={16} />} title={L('关于你', 'About you')} hint={L(`都可以不填：定时 agent 每次运行都会按 Kiro Crew 的 memory、过往对话、你的阅读记录和学习对话自动更新这里，改动记在「我的画像」的更新记录里。${settings?.agent_edited_at ? `上次由 agent 更新：${fmtTime(settings.agent_edited_at)}。` : ''}你手动改过的字段，agent 14 天内不动。`,
          `All optional: on every run the agent updates this from your Kiro Crew memory, past chats, reading history and the learning chat; each change is logged under My profile.${settings?.agent_edited_at ? ` Last updated by the agent: ${fmtTime(settings.agent_edited_at)}.` : ''} Fields you edit by hand are left alone for 14 days.`)}>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))' }}>
          <label style={{ display: 'grid', gap: 4, ...small }}>{L('称呼', 'Name')}<input style={input} value={name} onChange={(e) => setName(e.target.value)} placeholder={L('例如：小林', 'e.g. Alex')} /></label>
          <label style={{ display: 'grid', gap: 4, ...small }}>{L('你的笔记或周报目录（可选，本机路径）', 'Notes or weekly-report folder (optional, local path)')}<input style={input} value={notesDir} onChange={(e) => setNotesDir(e.target.value)} placeholder={L('例如：~/notes/weekly', 'e.g. ~/notes/weekly')} /></label>
        </div>
        <label style={{ display: 'grid', gap: 4, ...small }}>{L('你的工作（一两句）', 'Your work (a sentence or two)')}<textarea style={input} rows={2} value={role} onChange={(e) => setRole(e.target.value)} placeholder={L('例如：后端工程师，负责支付系统，最近在做服务拆分', 'e.g. Backend engineer on a payments system, splitting it into services')} /></label>
        <label style={{ display: 'grid', gap: 4, ...small }}>{L('表达偏好（卡片和学习对话都按这个写；留空时 agent 按你平时的说法总结）', 'Writing style (cards and the chat follow it; left empty, the agent infers it from how you write)')}<input style={input} value={style} onChange={(e) => setStyle(e.target.value)} placeholder={L('例如：中文，技术词保留英文，句子短', 'e.g. English, plain words, short sentences')} /></label>
        <label style={{ display: 'grid', gap: 4, ...small }}>{L('本职领域（一行一个，格式「名称：关键词，关键词」）', 'Work areas (one per line, "Name: keyword, keyword")')}<textarea style={input} rows={4} value={areas} onChange={(e) => setAreas(e.target.value)} placeholder={L('支付系统：payment，清结算，对账\n微服务：service mesh，gRPC，拆分', 'Payments: payment, settlement, reconciliation\nMicroservices: service mesh, gRPC')} /></label>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))' }}>
          <label style={{ display: 'grid', gap: 4, ...small }}>{L('想去的方向', 'Where you want to go')}<input style={input} value={curious} onChange={(e) => setCurious(e.target.value)} placeholder={L('例如：认知科学、组织设计、经济学', 'e.g. cognitive science, org design, economics')} /></label>
          <label style={{ display: 'grid', gap: 4, ...small }}>{L('新闻搜索词（逗号分隔）', 'News search terms (comma-separated)')}<input style={input} value={terms} onChange={(e) => setTerms(e.target.value)} placeholder={L('例如：OpenAI，Kubernetes', 'e.g. OpenAI, Kubernetes')} /></label>
        </div>
        <div><Btn color={C.accent as string} title={L('保存', 'Save')} onClick={saveProfile} active={busy === 'profile'}><Save size={14} />{L('保存', 'Save')}</Btn></div>
      </Section>

      <Section icon={<Settings size={16} />} title={L('语言', 'Language')} hint={L('界面语言。「自动」跟随 Kiro Crew 的界面语言。卡片和学习对话的语言按「关于你」里的表达偏好。', 'App language. Auto follows the Kiro Crew UI language. Cards and the chat follow the writing style under About you.')}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="radiogroup" aria-label={L('语言', 'Language')}>
          {[['auto', L('自动', 'Auto')], ['zh', '中文'], ['en', 'English']].map(([v, label]) => {
            const on = v === lang
            return (
              <button key={v} type="button" role="radio" aria-checked={on} onClick={() => saveLang(v)} disabled={!!busy}
                style={{ height: 34, padding: '0 14px', borderRadius: 10, cursor: 'pointer', fontSize: 13.5, fontWeight: on ? 650 : 500,
                  border: `1px solid ${on ? C.accent : C.border}`, background: on ? tint(C.accent as string, 16) : 'transparent', color: on ? C.accent : C.text }}>{label}</button>
            )
          })}
        </div>
      </Section>
    </div>
  )
}

function ProfileLog({ log }: { log: Any[] }) {
  return (
    <section style={card}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <ScrollText size={15} color={C.accent as string} />
        <h3 style={{ margin: 0, fontSize: 15.5, color: C.strong }}>{L('画像更新记录', 'Profile updates')}</h3>
        <span style={{ ...small, marginLeft: 'auto' }}>{L('每次定时运行时，agent 按 Kiro Crew 历史、阅读记录和学习对话更新', 'Updated by the agent on each run, from your Kiro Crew history, reading and the chat')}</span>
      </header>
      {!log.length && <p style={{ ...small, margin: 0 }}>{L('还没有更新记录。下一次运行会写下第一条。', 'No updates yet. The next run will write the first one.')}</p>}
      {log.map((g, i) => (
        <details key={i} open={i === 0} style={{ padding: '8px 0', borderTop: `1px solid ${C.border}` }}>
          <summary style={{ cursor: 'pointer', fontSize: 13.5, lineHeight: 1.55, color: C.text, listStyle: 'none' }}>
            <span style={{ ...small, marginRight: 8 }}>{fmtTime(g.at)}</span>{g.summary}
            <span style={{ ...small, marginLeft: 6 }}>{L(`${(g.changes || []).length} 处变化`, `${(g.changes || []).length} changes`)}</span>
          </summary>
          {(g.changes || []).length > 0 && (
            <ul style={{ ...small, margin: '6px 0 0', paddingLeft: 18 }}>
              {g.changes.map((c: string, j: number) => <li key={j}>{c}</li>)}
            </ul>
          )}
        </details>
      ))}
    </section>
  )
}

function TagStats({ history }: { history: Any[] }) {
  const since = new Date(Date.now() - 60 * 86400_000).toISOString().slice(0, 10)
  const rows: Record<string, number[]> = {}
  let total = 0
  for (const h of history) {
    if ((h.date || '') < since || !(h.tags || []).length) continue
    total += 1
    for (const t of h.tags) {
      const r = (rows[t] = rows[t] || [0, 0, 0, 0])
      r[0] += 1; r[1] += h.read_at ? 1 : 0; r[2] += h.useful_at ? 1 : 0; r[3] += h.dislike_at ? 1 : 0
    }
  }
  const list = Object.entries(rows).sort((a, b) => b[1][0] - a[1][0]).slice(0, 20)
  const max = Math.max(1, ...list.map(([, r]) => r[0]))
  return (
    <section style={card}>
      <header style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <h3 style={{ margin: 0, fontSize: 15.5, color: C.strong }}>{L('标签统计', 'Tag stats')}</h3>
        <span style={small}>{L(`最近 60 天 ${total} 张带标签的卡片。条长是推送次数，绿色是有用，灰色是不感兴趣。agent 按它决定接着讲哪些、去探索哪些。`, `${total} tagged cards in 60 days. Bar = times pushed; green = useful, grey = not interested. The agent uses this to decide what to deepen and where to explore.`)}</span>
      </header>
      {!list.length && <p style={{ ...small, margin: 0 }}>{L('还没有带标签的卡片。下一批开始会有。', 'No tagged cards yet. They start with the next batch.')}</p>}
      <div style={{ display: 'grid', gap: 6 }}>
        {list.map(([t, r]) => (
          <div key={t} style={{ display: 'grid', gridTemplateColumns: 'minmax(70px, 160px) 1fr auto', gap: 10, alignItems: 'center', fontSize: 13 }}>
            <span style={{ color: C.strong, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>#{t}</span>
            <div style={{ height: 10, borderRadius: 99, background: tint(C.accent as string, 10), width: `${(r[0] / max) * 100}%`, minWidth: 12, display: 'flex', overflow: 'hidden' }}>
              <span style={{ width: `${(r[2] / r[0]) * 100}%`, background: C.ok }} />
              <span style={{ flex: 1 }} />
              <span style={{ width: `${(r[3] / r[0]) * 100}%`, background: C.muted }} />
            </div>
            <span style={{ ...small, whiteSpace: 'nowrap' }}>{L(`${r[0]} 推送 · ${r[1]} 已读 · ${r[2]} 有用 · ${r[3]} 不感兴趣`, `${r[0]} · ${r[1]} read · ${r[2]} useful · ${r[3]} no`)}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

function Profile({ p, log, level, history }: { p: Any; log: Any[]; level: number; history: Any[] }) {
  if (!p) return <p style={small}>{L('画像还没有生成。点「再来一批」，agent 会从 Kiro Crew 的历史自动建立。', 'No profile yet. Press More and the agent builds it from your Kiro Crew history.')}</p>
  const labels = p.areas || {}
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ ...card, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ ...small, marginRight: 4 }}>{L('探索档位', 'Exploration')}</span>
        <Pill color={C.accent as string}><Telescope size={12} />{level} / 5 · {LEVELS[level]?.label}</Pill>
        <span style={{ ...small, marginRight: 12 }}>{L('（在「设置」里调）', '(change it in Settings)')}</span>
        <span style={{ ...small, marginRight: 4 }}>{L('领域', 'Areas')}</span>
        {Object.entries(labels).map(([k, a]: [string, any]) => (
          <Pill key={k} color={AREA_COLOR[k] || (C.muted as string)}>{a.explore ? L('探索 · ', 'Explore · ') : ''}{a.label}</Pill>
        ))}
      </div>
      <TagStats history={history} />
      <ProfileLog log={log} />
      <div style={{ display: 'grid', gap: 14, alignItems: 'start', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))' }}>
        <Band title={L('已掌握', 'Mastered')} hint={L('做得好的事。卡片从这里搭桥，不再推。', 'What you do well. Cards build from here and do not repeat it.')} color={C.ok as string} items={p.mastered || []} labels={labels} />
        <Band title={L('正在学', 'Learning')} hint={L('最近在问、刚开始做的事。利用卡片主要从这里出。', 'What you are asking about or starting. Exploit cards come from here.')} color={C.accent as string} items={p.learning || []} labels={labels} />
        <Band title={L('太远', 'Too far')} hint={L('眼下用不上，暂时不推。', 'Not useful yet; skipped for now.')} color={C.muted as string} items={p.far || []} labels={labels} />
      </div>
    </div>
  )
}

export default function ZpdDaily() {
  const api = useAppApi()
  const info = useAppInfo() as Any
  try { (SDK as any).useLanguageGeneration?.() } catch { /* older host */ }
  const [tab, setTab] = useState('today')
  const [data, setData] = useState<Any | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<{ msg: string; undo?: () => void } | null>(null)
  const cron = useCronJob(api)

  const load = useCallback(async () => {
    setBusy(true)
    try {
      const d = await api.get(API) as Any
      APP_DIR = d?.paths?.app_root || APP_DIR
      LANG = d?.settings?.language === 'zh' || d?.settings?.language === 'en' ? d.settings.language : hostLang()
      DATA_DIR = d?.paths?.data_dir || DATA_DIR
      setData(d)
      setError('')
    } catch (e: any) {
      setError(String(e?.message || e))
    } finally {
      setBusy(false)
    }
  }, [api])

  const mark = useCallback(async (id: string, kind: string, prev?: string | null) => {
    try {
      const res: Any = await api.post(FB_API, { item_id: id, kind })
      if (res && res.ok === false) throw new Error(res.error || L('记录失败', 'Could not save'))
      const undo: Record<string, string> = { read: 'unread', unread: 'read', useful: 'unuseful', unuseful: 'useful', dislike: 'undislike', undislike: 'dislike' }
      setToast({ msg: TOAST(kind) || L('已记录', 'Saved'), undo: prev === undefined ? () => mark(id, undo[kind], '') : undefined })
    } catch (e: any) {
      setToast({ msg: `${L('记录失败', 'Could not save')}: ${String(e?.message || e)}` })
    }
    load()
  }, [api, load])

  useEffect(() => {
    load()
    if (info?.active === false) return
    const t = setInterval(load, POLL_MS)
    return () => clearInterval(t)
  }, [load, info?.active])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(t)
  }, [toast])

  const today: Any = data?.today || null
  const items: Any[] = today?.items || []
  const profile: Any = data?.profile || null
  const labels = profile?.areas || {}
  const more = async () => {
    try {
      await api.post('/apps/zpd-daily/api/force', {})
      await cron.run(() => { load(); setToast({ msg: L('新的一批到了', 'New cards are here') }) })
      setToast({ msg: L('正在生成新的一批，通常要几分钟。完成后会自动显示。', 'Generating a new batch. This usually takes a few minutes; it shows up when done.') })
    } catch (e: any) {
      setToast({ msg: `${L('启动失败', 'Could not start')}: ${String(e?.message || e)}` })
    }
  }
  const todayIds = new Set(items.map((i) => i.id))
  const since30 = new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10)
  const backlog: Any[] = (data?.history || []).filter((h: Any) => !todayIds.has(h.id) && !h.read_at && !h.dislike_at && (h.date || '') >= since30)
  const [showBacklog, setShowBacklog] = useState(true)
  const nRead = items.filter((i) => i.read_at).length
  const nUseful = items.filter((i) => i.useful_at).length
  const nExplore = items.filter((i) => i.kind === 'explore').length

  const chat = useZpdChat(api, data?.chat?.slot || '', !!data?.chat?.setup, (msg) => setToast({ msg }))
  const ask = (it: Any) => chat.open({ ...it, date: it.date || today?.date })

  return (
    <div style={{ height: '100%', display: 'flex', minHeight: 0, color: C.text }}>
    <div style={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
      <div className="zpd-page" style={{ display: 'grid', gap: 16, alignContent: 'start', padding: '22px 26px 40px', maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ ...card, padding: '22px 24px', background: `linear-gradient(135deg, ${tint('#30a46c', 12)}, ${tint('#4f7bf7', 12)})` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <GraduationCap size={20} color="#30a46c" />
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: C.strong }}>ZPD Daily</h1>
            <span style={small}>{today ? `${dayLabel(today.date)}${today.batch > 1 ? L(` 第 ${today.batch} 批`, ` batch ${today.batch}`) : ''} · ${L('更新于', 'updated')} ${fmtTime(today.generated_at)}` : ''}{cron.job?.next_run_ts ? `${today ? ' · ' : ''}${L('下次定时', 'next run')} ${fmtTime(new Date(cron.job.next_run_ts * 1000).toISOString())}` : ''}</span>
            <span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <Btn onClick={more} color={C.ok as string} title={L('再生成一批新卡片', 'Generate a new batch')} active={cron.running}>
                {cron.running ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={14} />}{cron.running ? L('生成中…', 'Generating…') : L('再来一批', 'More')}
              </Btn>
              <Btn onClick={() => chat.open(null)} color={C.accent as string} title={L('打开 ZPD 学习对话', 'Open the ZPD learning chat')}>
                <MessagesSquare size={14} />{L('提问', 'Ask')}
              </Btn>
              <Btn onClick={load} color={C.accent as string} title={L('重新读取', 'Reload')}>
                <RefreshCw size={14} style={{ animation: busy ? 'spin 1s linear infinite' : undefined }} />{L('重新读取', 'Reload')}
              </Btn>
            </span>
          </div>
          <p style={{ margin: '10px 0 0', fontSize: 14.5, lineHeight: 1.7, color: C.strong }}>
            {L(`每批 ${data?.settings?.cards ?? 3} 张卡片，直接写出原文里对你是新的部分，不用打开原文也能读完。读完点「已读」，觉得有用点「有用」，以后会多推这一类；看完还想要，点「再来一批」。`,
              `${data?.settings?.cards ?? 3} cards per batch, each telling you what in the source is new to you, so you do not need to open it. Mark Read when done and Useful for more like it; want more now, press More.`)}
            {items.length > 0 && L(` 今天 ${items.length} 张（探索 ${nExplore} 张），已读 ${nRead} 张，有用 ${nUseful} 张。`, ` Today: ${items.length} cards (${nExplore} explore), ${nRead} read, ${nUseful} useful.`)}
          </p>
          {today?.note && <p style={{ ...small, margin: '6px 0 0' }}>{today.note}</p>}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Tabs value={tab} onChange={setTab} />
          {error && <Pill color={C.danger as string}>{L('读取失败', 'Load failed')}: {error}</Pill>}
        </div>

        {tab === 'today' && (items.length ? (
          <div style={{ display: 'grid', gap: 16 }}>
            {items.map((it) => <Card key={it.id} it={it} labels={labels} onAsk={ask} onMark={(id, kind) => mark(id, kind)} />)}
            {backlog.length > 0 && (
              <>
                <button type="button" onClick={() => setShowBacklog((v) => !v)} aria-expanded={showBacklog}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, border: 0, background: 'transparent', cursor: 'pointer', padding: '6px 2px', color: C.strong, fontSize: 15, fontWeight: 650 }}>
                  <History size={15} />{L(`之前没读的（${backlog.length} 张）`, `Unread from earlier (${backlog.length})`)}
                  <span style={{ ...small, fontWeight: 400 }}>{L('最近 30 天漏掉的卡片。有没读的卡片时，定时任务会先不生成新的。', 'Missed in the last 30 days. While cards are unread, scheduled runs wait.')}</span>
                  <ChevronDown size={15} style={{ transform: showBacklog ? 'rotate(180deg)' : undefined }} />
                </button>
                {showBacklog && backlog.slice(0, 12).map((it) => <Card key={it.id} it={it} labels={labels} onAsk={ask} onMark={(id, kind) => mark(id, kind)} />)}
                {showBacklog && backlog.length > 12 && <p style={small}>{L(`还有 ${backlog.length - 12} 张，在「历史」里按「未读」查看。`, `${backlog.length - 12} more under History → Unread.`)}</p>}
              </>
            )}
            <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', justifyContent: 'center', textAlign: 'center', padding: '22px 24px', borderStyle: 'dashed' }}>
              <span style={{ fontSize: 14, color: C.strong }}>
                {nRead >= items.length ? L('这一批都读完了。', 'All read in this batch.') : L(`这一批还有 ${items.length - nRead} 张没读。`, `${items.length - nRead} left to read in this batch.`)}
                {today?.batch > 1 ? L(` 今天第 ${today.batch} 批。`, ` Batch ${today.batch} today.`) : ''}
                {backlog.length > 0 ? L(` 之前还有 ${backlog.length} 张没读。`, ` ${backlog.length} unread from earlier.`) : ''}
              </span>
              <Btn color={C.accent as string} title={L('按当前画像、探索档位和每批条数再生成一批', 'Generate another batch with your current profile and settings')} onClick={more} active={cron.running}>
                {cron.running ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={14} />}
                {cron.running ? L('正在生成新的一批…', 'Generating a new batch…') : L('再来一批', 'More')}
              </Btn>
              <span style={small}>{L(`当前探索档位 ${data?.settings?.explore_level ?? 3}/5，每批 ${data?.settings?.cards ?? 3} 张，前面几批会留在「历史」里。`, `Exploration ${data?.settings?.explore_level ?? 3}/5, ${data?.settings?.cards ?? 3} per batch. Earlier batches stay in History.`)}</span>
            </div>
          </div>
        ) : !data ? <p style={small}>{L('读取中…', 'Loading…')}</p> : !profile ? (
          <div style={{ ...card, display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 16, color: C.strong }}>{L('第一次使用', 'Getting started')}</h3>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: C.strong }}>{L('不用先填任何东西。点下面的按钮，agent 会从 Kiro Crew 的 memory 和过往对话建立你的学习画像，再给出第一批卡片，通常要几分钟。以后每次运行都会自动更新画像。推送时间和探索档位可以在「设置」里改。', 'Nothing to fill in first. Press the button and the agent builds your learner profile from your Kiro Crew memory and past chats, then delivers your first batch; this usually takes a few minutes. Every later run keeps the profile up to date. Change the schedule and exploration level in Settings.')}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Btn color={C.ok as string} title={L('生成第一批', 'Generate the first batch')} onClick={more} active={cron.running}>{cron.running ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={14} />}{cron.running ? L('正在生成…', 'Generating…') : L('生成第一批', 'Generate the first batch')}</Btn>
              <Btn color={C.accent as string} title={L('去设置', 'Open Settings')} onClick={() => setTab('settings')}><Settings size={14} />{L('去设置', 'Open Settings')}</Btn>
            </div>
          </div>
        ) : <p style={small}>{L('今天的卡片还没有生成。可以等下一次定时运行，或点上面的「再来一批」。', 'No cards yet today. Wait for the next run, or press More above.')}</p>)}
        {tab === 'history' && <HistoryList items={data?.history || []} labels={labels} onAsk={ask} onMark={(id, kind) => mark(id, kind)} />}
        {tab === 'profile' && <Profile p={profile} log={data?.profile_log || []} level={data?.settings?.explore_level ?? 3} history={data?.history || []} />}
        {tab === 'settings' && data && <SettingsPage api={api} cron={cron} settings={data.settings || {}} onSaved={load} notify={(msg) => setToast({ msg })} />}
      </div>
    </div>

      {toast && (
        <div role="status" style={{
          position: 'fixed', left: '50%', bottom: 24, transform: 'translateX(-50%)', zIndex: 50,
          display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 12,
          fontSize: 13.5, color: C.strong, background: 'var(--bg-elevated, var(--bg, #fff))', border: `1px solid ${C.border}`,
          boxShadow: '0 8px 24px rgba(0,0,0,.18)',
        }}>
          <span>{toast.msg}</span>
          {toast.undo && (
            <Btn color={C.accent as string} title={L('撤销', 'Undo')} onClick={() => { const u = toast.undo!; setToast(null); u() }}>
              <Undo2 size={13} />{L('撤销', 'Undo')}
            </Btn>
          )}
        </div>
      )}
      <style>{'@keyframes spin{to{transform:rotate(360deg)}} details>summary::-webkit-details-marker{display:none}'
        + ' .zpd-page{container-type:inline-size}'
        + ' .zpd-body{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);column-gap:32px}'
        + ' @container (max-width:820px){.zpd-body{grid-template-columns:minmax(0,1fr)}}'}</style>
    </div>
  )
}
