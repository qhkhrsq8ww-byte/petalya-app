import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { asset } from './assets'
import { useT, type Text } from './i18n'
import { POSTURES, postureById, type PostureId } from './postures'
import type { Species } from './species'
import { useStore } from './store'

/* ——— icons: single hairline strokes, never filled ——— */

const ic = { fill: 'none', stroke: 'currentColor', strokeWidth: 0.9, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const Icon = {
  back: () => (
    <svg width="20" height="14" viewBox="0 0 20 14" {...ic}>
      <path d="M19 7H2M7 1.5 1.5 7 7 12.5" />
    </svg>
  ),
  settings: () => (
    <svg width="18" height="12" viewBox="0 0 18 12" {...ic} strokeWidth={0.8}>
      <path d="M1 3h16M1 9h16" />
      <circle cx="11.5" cy="3" r="1.8" fill="#efe2cc" />
      <circle cx="5.5" cy="9" r="1.8" fill="#efe2cc" />
    </svg>
  ),
  /** two stems — your plants */
  plants: () => (
    <svg width="18" height="18" viewBox="0 0 18 18" {...ic} strokeWidth={0.8}>
      <path d="M6 17V8.5M6 10.5C3.2 10.3 2 8.6 2 6.4c2.6.1 4 1.6 4 4.1ZM12 17V5M12 7.5c0-2.6 1.4-4.4 4-4.5 0 2.4-1.4 4.3-4 4.5ZM12 10c-2.2 0-3.6-1.3-3.8-3.2 2 0 3.5 1.1 3.8 3.2Z" />
    </svg>
  ),
  /** a window — sharing */
  window: () => (
    <svg width="16" height="18" viewBox="0 0 16 18" {...ic} strokeWidth={0.8}>
      <path d="M1.5 17V7a6.5 6.5 0 0 1 13 0v10ZM8 1v16M1.5 10h13" />
    </svg>
  ),
  plus: () => (
    <svg width="14" height="14" viewBox="0 0 14 14" {...ic} strokeWidth={0.8}>
      <path d="M7 1v12M1 7h12" />
    </svg>
  ),
  /** a bound journal — life archive */
  archive: () => (
    <svg width="16" height="18" viewBox="0 0 16 18" {...ic} strokeWidth={0.8}>
      <path d="M2.5 2.5h9a2 2 0 0 1 2 2v11h-9a2 2 0 0 1-2-2ZM2.5 13.5a2 2 0 0 1 2-2h9M6 5.5h4.5" />
    </svg>
  ),
  /** a porch roof over a step — waiting shares */
  porch: () => (
    <svg width="18" height="16" viewBox="0 0 18 16" {...ic} strokeWidth={0.8}>
      <path d="M1 6.5 9 1.5l8 5M3.5 5v9.5M14.5 5v9.5M1.5 14.5h15" />
    </svg>
  ),
  /** a leaf carried outward — share */
  share: () => (
    <svg width="16" height="16" viewBox="0 0 16 16" {...ic} strokeWidth={0.8}>
      <path d="M8 10.5V1.5M4.5 5 8 1.5 11.5 5M3 8.5v6h10v-6" />
    </svg>
  ),
  chevron: () => (
    <svg width="7" height="12" viewBox="0 0 7 12" {...ic} strokeWidth={0.8}>
      <path d="m1 1 5 5-5 5" />
    </svg>
  ),
}

export function IconButton({ label, onClick, children, className = '' }: { label: string; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid h-10 w-10 place-items-center rounded-full text-ink-soft/80 transition duration-700 hover:text-ink ${className}`}
    >
      {children}
    </button>
  )
}

/* ——— page chrome ——— */

/** Back stroke at top-left; title sits below it like a 题签, never centred in a bar. */
export function PageHead({ title, sub, onBack, right }: { title?: string; sub?: string; onBack?: () => void; right?: ReactNode }) {
  const { t } = useT()
  const { a } = useStore()
  return (
    <header className="relative z-10 px-[22px] pt-[max(52px,6.2cqh)]">
      <div className="flex h-10 items-center justify-between">
        <IconButton label={t('返回', 'Back')} onClick={onBack ?? a.pop} className="-ml-2">
          <Icon.back />
        </IconButton>
        {right}
      </div>
      {title && (
        <div className="mt-5 px-[10px]">
          <h1 className="text-[26px] font-light leading-tight tracking-[0.14em] text-ink [:lang(en)_&]:tracking-[0.01em]">{title}</h1>
          {sub && <p className="mt-2 text-[12.5px] font-light tracking-[0.1em] text-ink-soft">{sub}</p>}
        </div>
      )}
    </header>
  )
}

/** Plain paper ground with only a breath of the wall's light, for text-led pages. */
export function PaperGround({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-paper [container-type:size]">
      <img src={asset('wall-light.jpg')} alt="" aria-hidden className="pt-drift absolute inset-0 h-full w-full object-cover opacity-[0.28]" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-paper/40 to-paper/80" />
      <div className="relative flex h-full flex-col overflow-y-auto overscroll-contain [scrollbar-width:none]">{children}</div>
    </div>
  )
}

export function Section({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`px-8 ${className}`}>
      {title && <h2 className="mb-2 text-[11.5px] font-light tracking-[0.3em] text-ink-faint">{title}</h2>}
      {children}
    </section>
  )
}

/** A row separated by a hairline that fades at both ends. */
export function Row({
  label,
  hint,
  value,
  onClick,
  right,
  tone = 'ink',
}: {
  label: string
  hint?: string
  value?: string
  onClick?: () => void
  right?: ReactNode
  tone?: 'ink' | 'quiet'
}) {
  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-light tracking-[0.06em] ${tone === 'quiet' ? 'text-ink-soft' : 'text-ink'}`}>{label}</span>
        {hint && <span className="mt-1 block text-[11.5px] font-light leading-relaxed tracking-[0.04em] text-ink-faint">{hint}</span>}
      </span>
      {value && <span className="shrink-0 text-[12.5px] font-light tracking-[0.06em] text-ink-soft">{value}</span>}
      {right ?? (onClick && <span className="shrink-0 text-ink-faint"><Icon.chevron /></span>)}
    </>
  )
  const cls = 'pt-hair relative flex w-full items-center gap-4 py-[15px] text-left'
  return onClick ? (
    <button type="button" onClick={onClick} className={`${cls} transition-opacity duration-500 hover:opacity-70`}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-[20px] w-[36px] shrink-0 rounded-full border transition-colors duration-700 ${on ? 'border-umber/50 bg-ochre/15' : 'border-ink/20 bg-transparent'}`}
    >
      <span
        className={`absolute top-1/2 h-[12px] w-[12px] -translate-y-1/2 rounded-full transition-all duration-700 ${on ? 'left-[19px] bg-umber/80' : 'left-[3px] bg-ink/25'}`}
      />
    </button>
  )
}

/* ——— sheet ——— */

export function SheetFrame({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <div className={`absolute inset-0 z-40 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <button
        type="button"
        aria-label="close"
        tabIndex={-1}
        onClick={onClose}
        className={`absolute inset-0 bg-[rgba(58,44,32,.16)] transition-opacity duration-700 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        role="dialog"
        className={`absolute inset-x-0 bottom-0 rounded-t-[30px] bg-paper px-8 pb-[max(34px,4cqh)] pt-4 shadow-[0_-20px_40px_-20px_rgba(74,52,36,.3)] transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="mx-auto mb-6 h-[3px] w-9 rounded-full bg-ink/15" />
        {children}
      </div>
    </div>
  )
}

/* ——— the two spaces ——— */

export function TabBar() {
  const { s, a } = useStore()
  const { t } = useT()
  const tabs = [
    { id: 'garden' as const, label: t('花园', 'Garden'), sub: t('养花，照见自己', 'Tend a plant, see yourself') },
    { id: 'window' as const, label: t('窗台', 'Windowsill'), sub: t('赠花，安静关心', 'Gift a plant, care quietly') },
  ]
  return (
    <nav className="absolute inset-x-0 bottom-[max(22px,2.6cqh)] z-20 flex justify-center gap-12">
      {tabs.map((x) => {
        const active = s.tab === x.id
        return (
          <button
            key={x.id}
            type="button"
            onClick={() => a.setTab(x.id)}
            aria-current={active ? 'page' : undefined}
            className={`relative flex flex-col items-center py-2 text-[12.5px] tracking-[0.34em] transition-colors duration-700 [:lang(en)_&]:tracking-[0.16em] ${
              active ? 'text-ink' : 'text-ink-faint/80 hover:text-ink-soft'
            }`}
          >
            <span>{x.label}</span>
            <span className="mt-1 text-[9.5px] font-light tracking-[0.12em] text-ink-faint [:lang(en)_&]:tracking-normal">{x.sub}</span>
            <span className={`mt-1.5 h-[3px] w-[3px] rounded-full bg-umber transition-opacity duration-700 ${active ? 'opacity-80' : 'opacity-0'}`} />
          </button>
        )
      })}
    </nav>
  )
}

/** Short strokes marking which plant you are with. */
export function PagerMarks({ count, index, onPick }: { count: number; index: number; onPick?: (i: number) => void }) {
  if (count < 2) return null
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`${i + 1}`}
          onClick={() => onPick?.(i)}
          className="grid h-5 place-items-center"
        >
          <span className={`block h-px rounded-full bg-ink transition-all duration-700 ${i === index ? 'w-5 opacity-60' : 'w-2 opacity-20'}`} />
        </button>
      ))}
    </div>
  )
}

/**
 * Horizontal swipe between living pictures. Vertical scrolling and taps pass
 * through; a drag only becomes a swipe once it is clearly sideways.
 */
export function Pager({ count, index, onIndex, render }: { count: number; index: number; onIndex: (i: number) => void; render: (i: number, active: boolean) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [dx, setDx] = useState(0)
  const [dragging, setDragging] = useState(false)
  const g = useRef<{ x: number; y: number; t: number; lock: boolean | null; moved: boolean } | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const key = (e: KeyboardEvent) => {
      if (!el.closest('[data-active-screen]')) return
      if (e.key === 'ArrowRight' && index < count - 1) onIndex(index + 1)
      if (e.key === 'ArrowLeft' && index > 0) onIndex(index - 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [index, count, onIndex])

  return (
    <div
      ref={ref}
      className="absolute inset-0 touch-pan-y select-none overflow-hidden"
      onPointerDown={(e) => {
        g.current = { x: e.clientX, y: e.clientY, t: performance.now(), lock: null, moved: false }
      }}
      onPointerMove={(e) => {
        const d = g.current
        if (!d) return
        const mx = e.clientX - d.x
        const my = e.clientY - d.y
        if (d.lock === null && Math.hypot(mx, my) > 8) {
          d.lock = Math.abs(mx) > Math.abs(my)
          if (d.lock) {
            ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
            setDragging(true)
          }
        }
        if (d.lock) {
          d.moved = true
          const edge = (index === 0 && mx > 0) || (index === count - 1 && mx < 0)
          setDx(edge ? mx * 0.3 : mx)
        }
      }}
      onPointerUp={(e) => {
        const d = g.current
        g.current = null
        if (!d?.lock) return
        const w = ref.current?.clientWidth ?? 390
        const mx = e.clientX - d.x
        const v = mx / (performance.now() - d.t)
        let next = index
        if ((mx < -w * 0.18 || v < -0.45) && index < count - 1) next = index + 1
        if ((mx > w * 0.18 || v > 0.45) && index > 0) next = index - 1
        setDragging(false)
        setDx(0)
        if (next !== index) onIndex(next)
        if (d.moved) {
          const stop = (ev: Event) => {
            ev.stopPropagation()
            ev.preventDefault()
          }
          window.addEventListener('click', stop, { capture: true, once: true })
          setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 50)
        }
      }}
      onPointerCancel={() => {
        g.current = null
        setDragging(false)
        setDx(0)
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          transform: `translateX(calc(${-index * 100}% + ${dx}px))`,
          transition: dragging ? 'none' : 'transform 900ms cubic-bezier(.22,.8,.2,1)',
        }}
      >
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="absolute inset-y-0 w-full [container-type:size]" style={{ left: `${i * 100}%` }} aria-hidden={i !== index}>
            {Math.abs(i - index) <= 1 ? render(i, i === index) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ——— life, drawn per species ——— */

function stageState(i: number, current: number) {
  return i < current ? 'past' : i === current ? 'now' : 'later'
}

/**
 * Each species draws its own life:
 *  - once:     an open arc from seed to seed
 *  - seasonal: a ring that turns each year (count of years in the centre)
 *  - repeat:   an arc whose blooming section loops back for another flush
 * The number and names of stages always come from the species itself.
 */
export function LifeTrack({ species, stage, round, compact = false }: { species: Species; stage: number; round: number; compact?: boolean }) {
  const { t, lang } = useT()
  const uid = useId().replace(/:/g, '')
  const n = species.stages.length
  const cur = species.stages[stage]

  if (species.cycle === 'seasonal') {
    const R = compact ? 34 : 54
    const size = R * 2 + (compact ? 28 : 64)
    const c = size / 2
    return (
      <div className="flex items-center gap-6">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0 overflow-visible" aria-hidden>
          <circle cx={c} cy={c} r={R} fill="none" stroke="rgba(58,44,32,.18)" strokeWidth="0.8" />
          {species.stages.map((st, i) => {
            const ang = (i / n) * Math.PI * 2 - Math.PI / 2
            const px = c + Math.cos(ang) * R
            const py = c + Math.sin(ang) * R
            const state = i === stage ? 'now' : 'other'
            return (
              <g key={st.id}>
                {state === 'now' && <circle cx={px} cy={py} r="9" fill={`url(#${uid}s)`} />}
                <circle cx={px} cy={py} r={state === 'now' ? 3.2 : 1.8} fill={state === 'now' ? '#6e4a2e' : 'rgba(58,44,32,.35)'} />
                {!compact && (
                  <text
                    x={c + Math.cos(ang) * (R + 18)}
                    y={c + Math.sin(ang) * (R + 18) + 3.5}
                    textAnchor="middle"
                    className="fill-ink-soft font-serif"
                    style={{ fontSize: lang === 'zh' ? 10.5 : 9.5, fontWeight: 300, letterSpacing: lang === 'zh' ? '0.15em' : 0, opacity: state === 'now' ? 1 : 0.65 }}
                  >
                    {t(st.name)}
                  </text>
                )}
              </g>
            )
          })}
          <defs>
            <radialGradient id={`${uid}s`}>
              <stop offset="0" stopColor="rgba(236,190,110,.7)" />
              <stop offset="1" stopColor="rgba(236,190,110,0)" />
            </radialGradient>
          </defs>
          <text x={c} y={c + 4} textAnchor="middle" className="fill-ink font-serif" style={{ fontSize: compact ? 10 : 12, fontWeight: 300, letterSpacing: '0.12em' }}>
            {lang === 'zh' ? `第${['一', '二', '三', '四', '五'][round - 1] ?? round}年` : `Year ${round}`}
          </text>
        </svg>
        {compact && (
          <div>
            <p className="text-[14px] font-light tracking-[0.14em] text-ink">{t(cur.name)}</p>
            <p className="mt-1 text-[11.5px] font-light tracking-[0.04em] text-ink-soft">{t(cur.line)}</p>
          </div>
        )}
      </div>
    )
  }

  // once & repeat — an open line; repeat adds a returning arc.
  const W = 300
  const step = W / (n - 1)
  const loop = species.cycle === 'repeat' ? species.loop : undefined
  return (
    <div>
      <svg viewBox={`-8 ${loop ? -34 : -14} ${W + 16} ${loop ? 64 : 30}`} className="w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={`${uid}f`} x1="0" x2="1">
            <stop offset="0" stopColor="rgba(58,44,32,0)" />
            <stop offset=".08" stopColor="rgba(58,44,32,.26)" />
            <stop offset=".92" stopColor="rgba(58,44,32,.26)" />
            <stop offset="1" stopColor="rgba(58,44,32,0)" />
          </linearGradient>
          <radialGradient id={`${uid}s`}>
            <stop offset="0" stopColor="rgba(236,190,110,.75)" />
            <stop offset="1" stopColor="rgba(236,190,110,0)" />
          </radialGradient>
        </defs>
        <line x1={-8} x2={W + 8} y1={0} y2={0} stroke={`url(#${uid}f)`} strokeWidth="0.8" />
        {loop && (
          <path
            d={`M ${loop.from * step} -4 C ${loop.from * step} -30, ${loop.to * step} -30, ${loop.to * step} -4`}
            fill="none"
            stroke="rgba(110,74,46,.45)"
            strokeWidth="0.8"
            strokeDasharray="1.5 3"
          />
        )}
        {species.stages.map((st, i) => {
          const state = stageState(i, stage)
          return (
            <g key={st.id}>
              {state === 'now' && <circle cx={i * step} cy={0} r="11" fill={`url(#${uid}s)`} />}
              <circle cx={i * step} cy={0} r={state === 'now' ? 3.2 : 1.9} fill={state === 'later' ? 'rgba(58,44,32,.2)' : state === 'now' ? '#6e4a2e' : 'rgba(110,74,46,.6)'} />
            </g>
          )
        })}
      </svg>
      {!compact ? (
        <div className={`relative mt-3 ${n > 6 ? 'h-10' : 'h-8'}`}>
          {species.stages.map((st, i) => (
            <span
              key={st.id}
              className={`absolute top-0 -translate-x-1/2 whitespace-nowrap text-[10.5px] font-light tracking-[0.12em] [:lang(en)_&]:tracking-normal ${
                i === stage ? 'text-umber' : i < stage ? 'text-ink-soft' : 'text-ink-faint/70'
              } ${i % 2 && n > 6 ? 'top-4' : ''}`}
              style={{ left: `${(i / (n - 1)) * 100}%` }}
            >
              {t(st.name)}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-[12.5px] font-light tracking-[0.1em] text-ink-soft">
          <span className="text-umber">{t(cur.name)}</span>
          {loop && round > 1 && <span className="ml-3 text-ink-faint">{lang === 'zh' ? `第${['一', '二', '三', '四'][round - 1] ?? round}次花期` : `Bloom ${round}`}</span>}
        </p>
      )}
    </div>
  )
}

/** A posture said once, quietly — the word, then its line. Never a level. */
export function PostureLine({ id, className = '' }: { id: PostureId; className?: string }) {
  const { t } = useT()
  const p = postureById(id)
  return (
    <p className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 ${className}`}>
      <span className="text-[14px] font-light tracking-[0.2em] text-umber [:lang(en)_&]:tracking-[0.04em]">{t(p.name, p.en)}</span>
      <span className="text-[12.5px] font-light tracking-[0.06em] text-ink-soft [:lang(en)_&]:tracking-normal">{t(p.line, p.lineEn)}</span>
    </p>
  )
}

export { POSTURES }
export type { Text }
