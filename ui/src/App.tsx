import { useAppApi, useAppInfo, useChatLauncher } from '@kirocrew/app-sdk'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import {
  Check, ChevronDown, Compass, ExternalLink, FlaskConical, GraduationCap, HelpCircle, History, Layers,
  Lightbulb, Loader2, MessageCircleQuestion, MessagesSquare, RefreshCw,
  Sparkles, Star, Target, Telescope, Undo2, Footprints, X, ScrollText, Settings, Play, CalendarClock, Save,
} from 'lucide-react'

type Any = Record<string, any>

const API = '/apps/zpd-daily/api/state'
const FB_API = '/apps/zpd-daily/api/feedback'
const CHAT_API = '/apps/zpd-daily/api/chat'
// One dedicated chat for every ZPD question. POST /api/chat/slots with a name
// returns the existing slot when it is already there.
const CHAT_NAME = 'zpd-daily-chat'
const CHAT_TITLE = 'ZPD Daily 学习'
const SETTINGS_API = '/apps/zpd-daily/api/settings'
const CRONS = '/api/crons'
const CRON_NAME = 'zpd-daily/daily-refresh'
// paths come from the backend, so the app works wherever it is installed
let APP_DIR = ''
let DATA_DIR = ''
const setupMsg = () => `这是 ZPD Daily 的专用学习对话。以后这里的每个问题都请先读 ${APP_DIR}/scripts/CHAT_GUIDE.md 并照做（APP=${APP_DIR}，DATA=${DATA_DIR}）：按 ${DATA_DIR}/profile.json 里的学习画像调整解释深浅，已掌握的不再解释。读完回一句「好的」即可。`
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
  research: '#6366f1', systems: '#0ea5e9', strategy: '#d97706', economics: '#059669',
  learning: '#db2777', industry: '#64748b',
} as Record<string, string>, {
  get: (t, k: string) => t[k] || (k ? PALETTE[[...k].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % PALETTE.length] : undefined),
})

// two independent marks per card; 有用 also counts as 已读
const MARKS = {
  read: { on: 'read', off: 'unread', label: '已读', icon: <Check size={14} />, color: C.ok, hint: '标记已读，阅读记录会留在历史里' },
  useful: { on: 'useful', off: 'unuseful', label: '有用', icon: <Star size={14} />, color: C.warn, hint: '标记有用：以后多推这一类，并接着讲这个主题' },
} as const
const TOAST: Record<string, string> = {
  read: '已标记已读', unread: '已取消已读', useful: '已标记有用，以后会多推这一类', unuseful: '已取消有用',
}

function fmtTime(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return String(iso)
  return d.toLocaleString('zh-CN', { timeZone: TZ, month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
}
function dayLabel(day?: string): string {
  if (!day) return ''
  const d = new Date(`${day}T12:00:00+08:00`)
  if (isNaN(d.getTime())) return day
  return d.toLocaleDateString('zh-CN', { timeZone: TZ, month: 'long', day: 'numeric', weekday: 'short' })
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
    it.example && <Block key="ex" icon={<Lightbulb size={13} />} label="原文里的例子" color={C.warn as string}>{it.example}</Block>,
    explore && it.bridge && <Block key="br" icon={<Compass size={13} />} label="和你的工作有什么关系" color={color}>{it.bridge}</Block>,
    it.known && <Block key="kn" icon={<Footprints size={13} />} label="你已经会的" color={C.muted as string}>{it.known}</Block>,
    legacy && it.next_step && <Block key="ns" icon={<Sparkles size={13} />} label="新的一步" color={color}>{it.next_step}</Block>,
    it.try && <Block key="tr" icon={<FlaskConical size={13} />} label="动手试试（30 分钟内）" color={C.ok as string}>{it.try}</Block>,
  ].filter(Boolean)
  return (
    <article style={{ ...card, display: 'grid', gap: 14, borderLeft: `4px solid ${color}`, padding: '20px 24px', opacity: read && !useful ? 0.92 : 1 }}>
      <header style={{ display: 'grid', gap: 6 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <Pill color={color}>{explore ? <Telescope size={12} /> : <Target size={12} />}{explore ? '探索' : '本职'} · {labels[it.area]?.label || it.area}</Pill>
          {it.source && <span style={small}>{it.source}</span>}
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            {useful && <Pill color={C.warn as string}><Star size={11} />有用</Pill>}
            {read && <Pill color={C.ok as string}><Check size={11} />已读 {fmtTime(it.read_at)}</Pill>}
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
              <div style={{ ...small, fontWeight: 600, marginBottom: 4 }}>对你是新的</div>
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
        {it.id && (['read', 'useful'] as const).map((k) => {
          const m = MARKS[k]
          const on = k === 'read' ? read : useful
          return (
            <Btn key={k} color={m.color as string} title={on ? `取消${m.label}` : m.hint} active={on}
              onClick={() => onMark(it.id, on ? m.off : m.on)}>
              {m.icon}{m.label}
            </Btn>
          )
        })}
        {it.check && (
          <button type="button" onClick={() => setShowCheck((v) => !v)} aria-expanded={showCheck}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: 0, background: 'transparent', padding: '0 4px', cursor: 'pointer', color: C.accent, fontSize: 13 }}>
            <HelpCircle size={14} />{showCheck ? '收起自测题' : '看自测题'}
          </button>
        )}
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <a href={it.link} target="_blank" rel="noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: C.muted, fontSize: 12.5, textDecoration: 'none' }}>
            <ExternalLink size={13} />原文（可选{it.read_min ? `，约 ${it.read_min} 分钟` : ''}）
          </a>
          <button type="button" onClick={() => onAsk(it)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: `1px solid ${C.border}`, borderRadius: 9, height: 30, padding: '0 11px', background: 'transparent', cursor: 'pointer', color: C.accent, fontSize: 12.5 }}>
            <MessageCircleQuestion size={14} />问这张卡
          </button>
        </span>
      </footer>
    </article>
  )
}

/* ---------- ZPD chat ---------- */
function cardContext(it: Any): string {
  const lines = [
    `关于 ZPD Daily 卡片「${it.title}」（${it.date || ''} ${it.kind === 'explore' ? '探索' : '本职'}，area: ${it.area}，topic_id: ${it.topic_id}）`,
    it.takeaway && `结论：${it.takeaway}`,
    ...(Array.isArray(it.points) ? it.points.map((p: string) => `- ${p}`) : []),
    it.example && `例子：${it.example}`,
    it.bridge && `和工作的关系：${it.bridge}`,
    `原文：${it.link}`,
  ]
  return lines.filter(Boolean).join('\n')
}

function askText(question: string, it: Any | null): string {
  const head = `【ZPD Daily 提问】请按 ${APP_DIR}/scripts/CHAT_GUIDE.md 回答，深浅按 ${DATA_DIR}/profile.json 的画像。`
  return [head, it ? cardContext(it) : '', `问题：${question}`].filter(Boolean).join('\n\n')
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
    if (!key) throw new Error('没有拿到会话 key')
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
      notify(`打开学习对话失败：${String(e?.message || e)}`)
    }
  }, [api, slot, setupDone, openChat, notify])
  return { open }
}

function Tabs({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const tabs = [
    { k: 'today', label: '今日', icon: <Sparkles size={14} /> },
    { k: 'history', label: '历史', icon: <History size={14} /> },
    { k: 'profile', label: '我的画像', icon: <Layers size={14} /> },
    { k: 'settings', label: '设置', icon: <Settings size={14} /> },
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

const FILTERS = [
  { k: 'all', label: '全部' }, { k: 'useful', label: '有用' }, { k: 'read', label: '已读' }, { k: 'unread', label: '未读' },
] as const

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
          {h.useful_at && <Pill color={C.warn as string}><Star size={11} />有用</Pill>}
          {h.read_at ? <Pill color={C.ok as string}><Check size={11} />已读 {fmtTime(h.read_at)}</Pill> : <span style={small}>未读</span>}
          <ChevronDown size={15} color={C.muted as string} style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .15s' }} />
        </span>
      </button>
      {open && <div style={{ padding: '4px 0 14px' }}><Card it={h} labels={labels} onMark={onMark} onAsk={onAsk} /></div>}
    </div>
  )
}

function HistoryList({ items, labels, onMark, onAsk }: { items: Any[]; labels: Any; onMark: (id: string, kind: string) => void; onAsk: (it: Any) => void }) {
  const [f, setF] = useState<string>('all')
  if (!items.length) return <p style={small}>还没有历史记录。</p>
  const keep = (h: Any) => f === 'all' || (f === 'useful' ? !!h.useful_at : f === 'read' ? !!h.read_at : !h.read_at)
  const shown = items.filter(keep)
  const days: Record<string, Any[]> = {}
  shown.forEach((h) => { (days[h.date] = days[h.date] || []).push(h) })
  const nRead = items.filter((h) => h.read_at).length
  const nUseful = items.filter((h) => h.useful_at).length
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {FILTERS.map((x) => (
          <Btn key={x.k} color={C.accent as string} title={x.label} active={f === x.k} onClick={() => setF(x.k)}>{x.label}</Btn>
        ))}
        <span style={{ ...small, marginLeft: 'auto' }}>共 {items.length} 张，已读 {nRead}，有用 {nUseful}。点一行展开整张卡片。</span>
      </div>
      {!shown.length && <p style={small}>没有符合的卡片。</p>}
      {Object.entries(days).map(([day, list]) => (
        <section key={day} style={card}>
          <h3 style={{ margin: '0 0 6px', fontSize: 14.5, color: C.strong }}>{dayLabel(day)}<span style={{ ...small, marginLeft: 8, fontWeight: 400 }}>{list.length} 张</span></h3>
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
        <span style={{ ...small, marginLeft: 'auto' }}>{items.length} 项</span>
      </header>
      <p style={{ ...small, margin: '0 0 8px' }}>{hint}</p>
      {items.map((t) => (
        <details key={t.id} style={{ padding: '7px 0', borderTop: `1px solid ${C.border}` }}>
          <summary style={{ cursor: 'pointer', fontSize: 13.5, lineHeight: 1.55, color: C.text, listStyle: 'none' }}>
            {t.area && <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 99, marginRight: 8, background: AREA_COLOR[t.area] || C.muted }} title={labels[t.area]?.label} />}
            {t.topic}
            {t.progress ? <span style={{ ...small, marginLeft: 6 }}>已懂 {t.progress} 次</span> : null}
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
  { n: 0, label: '完全利用', explore: 0, fresh: 0 },
  { n: 1, label: '以利用为主', explore: 1 / 3, fresh: 0 },
  { n: 2, label: '利用多于探索', explore: 1 / 3, fresh: 1 / 3 },
  { n: 3, label: '探索多于利用', explore: 2 / 3, fresh: 2 / 3 },
  { n: 4, label: '以探索为主', explore: 2 / 3, fresh: 1 },
  { n: 5, label: '完全探索', explore: 1, fresh: 1 },
]
// same rounding as refresh.py, so the page says exactly what commit will accept
const share = (f: number, n: number) => Math.floor(f * n + 0.5)
function levelHint(level: number, n: number): string {
  const l = LEVELS[level]
  const e = share(l.explore, n), z = n - e, f = share(l.fresh, n)
  return `每批 ${n} 张：本职 ${z} 张、探索 ${e} 张${f ? `，至少 ${f} 张是画像里没有的新主题` : '，接着讲你正在学和标了「有用」的主题'}`
}
const DAYS = [
  ['mon', '一'], ['tue', '二'], ['wed', '三'], ['thu', '四'], ['fri', '五'], ['sat', '六'], ['sun', '日'],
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
    if (!job) throw new Error(err || '没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。')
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
      if (r && r.ok === false) throw new Error(r.error || '保存失败')
      onSaved()
      return true
    } catch (e: any) {
      notify(`保存失败：${String(e?.message || e)}`)
      return false
    } finally {
      setBusy('')
    }
  }
  const saveLevel = async (n: number) => {
    setLevel(n)
    if (await save('level', { explore_level: n })) notify(`探索档位改为 ${n}：${LEVELS[n].label}。下一次推荐开始生效。`)
  }
  const saveCards = async (n: number) => {
    setCards(n)
    if (await save('cards', { cards: n })) notify(`每批改为 ${n} 张。下一批开始生效。`)
  }
  const saveSchedule = async () => {
    if (!days.length) { notify('至少选一天'); return }
    setBusy('schedule')
    const tz = browserTz()
    try {
      if (!cron.job) throw new Error('没有找到这个 app 的定时任务。请到 app 详情页批准新权限后再试。')
      await api.patch(`${CRONS}/${encodeURIComponent(cron.job.id)}`, { cron: cronExpr(days, time), timezone: tz })
      await save('schedule', { schedule: { days, time, timezone: tz, job_id: cron.job.id } })
      await cron.reload()
      notify('定时已更新')
    } catch (e: any) {
      notify(`定时更新失败：${String(e?.message || e)}`)
    } finally {
      setBusy('')
    }
  }
  const runNow = async () => {
    try {
      await cron.run(onSaved)
      notify('已开始生成，完成后新卡片会出现在「今日」')
    } catch (e: any) {
      notify(`启动失败：${String(e?.message || e)}`)
    }
  }
  const saveProfile = async () => {
    const parsed = areas.split('\n').map((line) => line.trim()).filter(Boolean).map((line, i) => {
      const [label, kw = ''] = line.split(/[:：]/)
      const key = (label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `area${i + 1}`).slice(0, 24)
      return { key, label: label.trim(), keywords: split(kw) }
    })
    if (await save('profile', { name, role, curious, style, notes_dir: notesDir, search_terms: split(terms), areas: parsed })) notify('已保存。画像会在下一次定时运行时按这些信息更新。')
  }
  const next = cron.job?.next_run_ts ? fmtTime(new Date(cron.job.next_run_ts * 1000).toISOString()) : ''
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <Section icon={<Telescope size={16} />} title="探索与利用" hint="像强化学习一样：利用是接着讲你在学的，探索是带你去没去过的地方。">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 8 }} role="radiogroup" aria-label="探索档位">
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
        <div style={{ display: 'flex', justifyContent: 'space-between', ...small }}><span>← 利用（exploitation）</span><span>探索（exploration）→</span></div>
        <p style={{ margin: 0, fontSize: 14, color: C.strong }}>当前 {level} 档：{levelHint(level, cards)}。默认 3 档。</p>
      </Section>

      <Section icon={<Layers size={16} />} title="每批几张" hint="定时推送和「再来一批」都按这个数生成。默认 3 张。">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="radiogroup" aria-label="每批条数">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
            const on = n === cards
            return (
              <button key={n} type="button" role="radio" aria-checked={on} onClick={() => saveCards(n)} disabled={!!busy}
                style={{ width: 44, height: 36, borderRadius: 10, cursor: 'pointer', fontSize: 14.5, fontWeight: on ? 700 : 500,
                  border: `1px solid ${on ? C.accent : C.border}`, background: on ? tint(C.accent as string, 16) : 'transparent', color: on ? C.accent : C.text }}>{n}</button>
            )
          })}
        </div>
        <p style={{ ...small, margin: 0 }}>张数越多，每次生成越久。一批 5 张以上通常要 10 分钟以上。</p>
      </Section>

      <Section icon={<CalendarClock size={16} />} title="什么时候推送" hint={next ? `下次运行：${next}` : cron.job ? '' : cron.err ? `读不到定时任务：${cron.err}` : '正在读取定时任务…'}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ ...small, marginRight: 4 }}>每周</span>
          {DAYS.map(([d, zh]) => {
            const on = days.includes(d)
            return (
              <button key={d} type="button" aria-pressed={on} onClick={() => setDays(on ? days.filter((x) => x !== d) : [...days, d])}
                style={{ width: 36, height: 32, borderRadius: 9, cursor: 'pointer', fontSize: 13.5, fontWeight: on ? 650 : 500,
                  border: `1px solid ${on ? C.accent : C.border}`, background: on ? tint(C.accent as string, 16) : 'transparent', color: on ? C.accent : C.text }}>{zh}</button>
            )
          })}
          <Btn color={C.muted as string} title="每天" onClick={() => setDays(DAYS.map(([d]) => d))}>每天</Btn>
          <Btn color={C.muted as string} title="工作日" onClick={() => setDays(['mon', 'tue', 'wed', 'thu', 'fri'])}>工作日</Btn>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="时间"
            style={{ ...input, width: 120, marginLeft: 8 }} />
          <span style={small}>{browserTz()}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Btn color={C.accent as string} title="保存定时" onClick={saveSchedule} active={busy === 'schedule'}><Save size={14} />保存定时</Btn>
          <Btn color={C.ok as string} title="现在就生成一次" onClick={runNow} active={cron.running}>{cron.running ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Play size={14} />}{cron.running ? '正在生成…' : '现在生成一次'}</Btn>
        </div>
      </Section>

      <Section icon={<Layers size={16} />} title="关于你" hint={`第一次使用要填工作和领域。之后定时 agent 会按你的阅读记录、学习对话和 Kiro Crew 历史自动更新这里，改动记在「我的画像」的更新记录里。${settings?.agent_edited_at ? `上次由 agent 更新：${fmtTime(settings.agent_edited_at)}。` : ''}你手动改过的字段，agent 14 天内不动。`}>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))' }}>
          <label style={{ display: 'grid', gap: 4, ...small }}>称呼<input style={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：Chen" /></label>
          <label style={{ display: 'grid', gap: 4, ...small }}>你的笔记或周报目录（可选，本机路径）<input style={input} value={notesDir} onChange={(e) => setNotesDir(e.target.value)} placeholder="例如：~/notes/weekly" /></label>
        </div>
        <label style={{ display: 'grid', gap: 4, ...small }}>你的工作（一两句）<textarea style={input} rows={2} value={role} onChange={(e) => setRole(e.target.value)} placeholder="例如：后端工程师，负责支付系统，最近在做服务拆分" /></label>
        <label style={{ display: 'grid', gap: 4, ...small }}>表达偏好（可选，卡片和学习对话都按这个写；留空时 agent 按你平时的说法总结）<input style={input} value={style} onChange={(e) => setStyle(e.target.value)} placeholder="例如：中文，技术词保留英文，句子短" /></label>
        <label style={{ display: 'grid', gap: 4, ...small }}>本职领域（一行一个，格式「名称：关键词，关键词」）<textarea style={input} rows={4} value={areas} onChange={(e) => setAreas(e.target.value)} placeholder={'支付系统：payment，清结算，对账\n微服务：service mesh，gRPC，拆分'} /></label>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))' }}>
          <label style={{ display: 'grid', gap: 4, ...small }}>想去的方向（可选）<input style={input} value={curious} onChange={(e) => setCurious(e.target.value)} placeholder="例如：认知科学、组织设计、经济学" /></label>
          <label style={{ display: 'grid', gap: 4, ...small }}>新闻搜索词（逗号分隔）<input style={input} value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="例如：OpenAI，Kubernetes" /></label>
        </div>
        <div><Btn color={C.accent as string} title="保存" onClick={saveProfile} active={busy === 'profile'}><Save size={14} />保存</Btn></div>
      </Section>
    </div>
  )
}

function ProfileLog({ log }: { log: Any[] }) {
  return (
    <section style={card}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <ScrollText size={15} color={C.accent as string} />
        <h3 style={{ margin: 0, fontSize: 15.5, color: C.strong }}>画像更新记录</h3>
        <span style={{ ...small, marginLeft: 'auto' }}>每天 07:00 由定时 agent 按阅读记录、学习对话和周报更新</span>
      </header>
      {!log.length && <p style={{ ...small, margin: 0 }}>还没有更新记录。明天 07:00 的定时任务会写下第一条。</p>}
      {log.map((g, i) => (
        <details key={i} open={i === 0} style={{ padding: '8px 0', borderTop: `1px solid ${C.border}` }}>
          <summary style={{ cursor: 'pointer', fontSize: 13.5, lineHeight: 1.55, color: C.text, listStyle: 'none' }}>
            <span style={{ ...small, marginRight: 8 }}>{fmtTime(g.at)}</span>{g.summary}
            <span style={{ ...small, marginLeft: 6 }}>{(g.changes || []).length} 处变化</span>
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

function Profile({ p, log, level }: { p: Any; log: Any[]; level: number }) {
  if (!p) return <p style={small}>画像还没有生成。</p>
  const labels = p.areas || {}
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div style={{ ...card, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ ...small, marginRight: 4 }}>探索档位</span>
        <Pill color={C.accent as string}><Telescope size={12} />{level} / 5 · {LEVELS[level]?.label}</Pill>
        <span style={{ ...small, marginRight: 12 }}>（在「设置」里调）</span>
        <span style={{ ...small, marginRight: 4 }}>领域</span>
        {Object.entries(labels).map(([k, a]: [string, any]) => (
          <Pill key={k} color={AREA_COLOR[k] || (C.muted as string)}>{a.explore ? '探索 · ' : ''}{a.label}</Pill>
        ))}
      </div>
      <ProfileLog log={log} />
      <div style={{ display: 'grid', gap: 14, alignItems: 'start', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))' }}>
        <Band title="已掌握" hint="做得好的事。卡片从这里搭桥，不再推。" color={C.ok as string} items={p.mastered || []} labels={labels} />
        <Band title="正在学" hint="最近在问、刚开始做的事。每日卡片主要从这里出。" color={C.accent as string} items={p.learning || []} labels={labels} />
        <Band title="太远" hint="眼下用不上，暂时不推。" color={C.muted as string} items={p.far || []} labels={labels} />
      </div>
    </div>
  )
}

export default function ZpdDaily() {
  const api = useAppApi()
  const info = useAppInfo() as Any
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
      if (res && res.ok === false) throw new Error(res.error || '记录失败')
      const undo: Record<string, string> = { read: 'unread', unread: 'read', useful: 'unuseful', unuseful: 'useful' }
      setToast({ msg: TOAST[kind] || '已记录', undo: prev === undefined ? () => mark(id, undo[kind], '') : undefined })
    } catch (e: any) {
      setToast({ msg: `记录失败：${String(e?.message || e)}` })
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
      await cron.run(() => { load(); setToast({ msg: '新的一批到了' }) })
      setToast({ msg: '正在生成新的一批，通常要几分钟。完成后会自动显示。' })
    } catch (e: any) {
      setToast({ msg: `启动失败：${String(e?.message || e)}` })
    }
  }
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
            <span style={small}>{today ? `${dayLabel(today.date)}${today.batch > 1 ? ` 第 ${today.batch} 批` : ''} · 更新于 ${fmtTime(today.generated_at)}` : ''}{cron.job?.next_run_ts ? ` · 下次定时 ${fmtTime(new Date(cron.job.next_run_ts * 1000).toISOString())}` : ''}</span>
            <span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <Btn onClick={more} color={C.ok as string} title="再生成一批新卡片" active={cron.running}>
                {cron.running ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={14} />}{cron.running ? '生成中…' : '再来一批'}
              </Btn>
              <Btn onClick={() => chat.open(null)} color={C.accent as string} title="打开 ZPD 学习对话">
                <MessagesSquare size={14} />提问
              </Btn>
              <Btn onClick={load} color={C.accent as string} title="重新读取">
                <RefreshCw size={14} style={{ animation: busy ? 'spin 1s linear infinite' : undefined }} />重新读取
              </Btn>
            </span>
          </div>
          <p style={{ margin: '10px 0 0', fontSize: 14.5, lineHeight: 1.7, color: C.strong }}>
            每批 {data?.settings?.cards ?? 3} 张卡片，直接写出原文里对你是新的部分，不用打开原文也能读完。读完点「已读」，觉得有用点「有用」，以后会多推这一类；看完还想要，点「再来一批」。
            {items.length > 0 && ` 今天 ${items.length} 张（探索 ${nExplore} 张），已读 ${nRead} 张，有用 ${nUseful} 张。`}
          </p>
          {today?.note && <p style={{ ...small, margin: '6px 0 0' }}>{today.note}</p>}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Tabs value={tab} onChange={setTab} />
          {error && <Pill color={C.danger as string}>读取失败：{error}</Pill>}
        </div>

        {tab === 'today' && (items.length ? (
          <div style={{ display: 'grid', gap: 16 }}>
            {items.map((it) => <Card key={it.id} it={it} labels={labels} onAsk={ask} onMark={(id, kind) => mark(id, kind)} />)}
            <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', justifyContent: 'center', textAlign: 'center', padding: '22px 24px', borderStyle: 'dashed' }}>
              <span style={{ fontSize: 14, color: C.strong }}>
                {nRead >= items.length ? '这一批都读完了。' : `这一批还有 ${items.length - nRead} 张没读。`}
                {today?.batch > 1 ? ` 今天第 ${today.batch} 批。` : ''}
              </span>
              <Btn color={C.accent as string} title="按当前画像、探索档位和每批条数再生成一批" onClick={more} active={cron.running}>
                {cron.running ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={14} />}
                {cron.running ? '正在生成新的一批…' : '再来一批'}
              </Btn>
              <span style={small}>当前探索档位 {data?.settings?.explore_level ?? 3}/5，每批 {data?.settings?.cards ?? 3} 张，前面几批会留在「历史」里。</span>
            </div>
          </div>
        ) : !data ? <p style={small}>读取中…</p> : !profile ? (
          <div style={{ ...card, display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 16, color: C.strong }}>第一次使用</h3>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: C.strong }}>先在「设置」里写下你的工作和本职领域，选好推送时间和探索档位，再点「现在生成一次」。定时 agent 会据此建立你的学习画像，并给出第一批卡片。</p>
            <div><Btn color={C.accent as string} title="去设置" onClick={() => setTab('settings')}><Settings size={14} />去设置</Btn></div>
          </div>
        ) : <p style={small}>今天的卡片还没有生成。可以等下一次定时运行，或在「设置」里点「现在生成一次」。</p>)}
        {tab === 'history' && <HistoryList items={data?.history || []} labels={labels} onAsk={ask} onMark={(id, kind) => mark(id, kind)} />}
        {tab === 'profile' && <Profile p={profile} log={data?.profile_log || []} level={data?.settings?.explore_level ?? 3} />}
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
            <Btn color={C.accent as string} title="撤销" onClick={() => { const u = toast.undo!; setToast(null); u() }}>
              <Undo2 size={13} />撤销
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
