import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { asset } from './assets'
import type { Daylight } from './daylight'
import type { Look } from './lifecycle'
import type { Art } from './species'
import { postureById, type PostureId } from './postures'

const WALL_SRC = asset('wall-light.jpg')
const LEGACY_RATIO = 0.75

const maskOf = (src: string): CSSProperties => ({
  maskImage: `url(${src})`,
  WebkitMaskImage: `url(${src})`,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
})

const grain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .27 0 0 0 0 .2 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

/**
 * A paper wall in natural light. The photograph carries the light;
 * a second, screened copy lets the light swell (the plant's breath).
 */
export function Wall({
  daylight,
  breath,
  position = '30% 40%',
  dim = 0,
}: {
  daylight: Daylight
  breath?: { duration: number; high: number }
  position?: string
  /** 0–1: fade the photograph toward plain paper (text-led pages) */
  dim?: number
}) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-paper-deep" aria-hidden>
      <img src={WALL_SRC} alt="" className="pt-drift absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
      {breath && (
        <img
          src={WALL_SRC}
          alt=""
          className="pt-breath absolute inset-0 h-full w-full object-cover mix-blend-screen"
          style={
            {
              objectPosition: position,
              animation: `pt-breathe ${breath.duration}s ease-in-out infinite`,
              '--breath-high': breath.high * daylight.light,
              '--breath-low': 0.04,
            } as CSSProperties
          }
        />
      )}
      {dim > 0 && <div className="absolute inset-0 bg-paper" style={{ opacity: dim }} />}
      <div className="absolute inset-0 opacity-[0.07] mix-blend-multiply" style={{ backgroundImage: grain }} />
    </div>
  )
}

/** Time-of-day air laid over wall and plant, beneath the text. */
export function Air({ daylight }: { daylight: Daylight }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 transition-colors duration-[3000ms]"
      style={{ background: daylight.veil, mixBlendMode: daylight.veilBlend }}
    />
  )
}

type PlantProps = {
  art: Art
  daylight: Daylight
  /** Artwork height, in container-height units. */
  h: number
  /** Horizontal position of the artwork's focus (any CSS length expression). */
  x: string
  /** Vertical position of the focus, in container-height units. */
  y: number
  tilt?: number
  swayDuration?: number
  /** posture warmth of the light on the petals */
  glow?: number
  className?: string
  style?: CSSProperties
  onClick?: () => void
  label?: string
  /** how the artwork shows this stage: revealed from the ground, faded, bowed, held still */
  look?: Look
}

const FULL: Look = { reveal: 1, fade: 0, bow: 0, still: false }

/**
 * A plant artwork standing in the room: a soft warm shadow on the wall,
 * sunlight on the upper growth, the lower plant settling into shade.
 * The same component renders every plant in Garden, Window and Archive,
 * so a plant keeps one identity wherever it appears.
 */
export function Plant({ art, daylight, h, x, y, tilt = 0, swayDuration = 14, glow = 1, className = '', style, onClick, label, look = FULL }: PlantProps) {
  const w = h * (art.aspect ?? LEGACY_RATIO)
  const { shadow } = daylight
  const mask = maskOf(art.cutout)
  const Tag = onClick ? 'button' : 'div'
  const r = look.reveal * 100
  const growMask =
    look.reveal < 1 ? `linear-gradient(to top, #000 0%, #000 ${Math.max(0, r - 12)}%, transparent ${r}%)` : undefined
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={onClick ? label : undefined}
      aria-hidden={onClick ? undefined : true}
      className={`absolute block p-0 ${className}`}
      style={{
        height: `${h}cqh`,
        width: `${w}cqh`,
        left: `calc(${x} - ${w * art.focus.x}cqh)`,
        top: `calc(${y}cqh - ${h * art.focus.y}cqh)`,
        ...style,
      }}
    >
      <div
        className={`absolute inset-0 transition-[filter,mask-image] duration-[2400ms] ${look.still ? '' : 'pt-sway'}`}
        style={
          {
            '--tilt': `${tilt + look.bow}deg`,
            '--sway-dur': `${swayDuration}s`,
            transformOrigin: `${art.base * 100}% 100%`,
            transform: look.still ? `rotate(${tilt + look.bow}deg)` : undefined,
            filter: look.fade ? `saturate(${1 - look.fade * 0.75}) sepia(${look.fade * 0.4}) brightness(${1 - look.fade * 0.06})` : undefined,
            maskImage: growMask,
            WebkitMaskImage: growMask,
          } as CSSProperties
        }
      >
        <div
          className="absolute inset-0 transition-all duration-[3000ms]"
          style={{
            ...mask,
            background: '#5c3f2a',
            opacity: shadow.opacity,
            filter: `blur(${shadow.blur}px)`,
            transform: `translate(${shadow.x}%, ${shadow.y}%) skewX(-7deg)`,
            transformOrigin: '50% 100%',
          }}
        />
        {art.ink && <img src={art.ink} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />}
        <img src={art.cutout} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />
        <div
          className="absolute inset-0 mix-blend-multiply"
          style={{
            ...mask,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0) 38%, rgba(110,86,62,.16) 66%, rgba(96,74,54,.26) 100%)',
          }}
        />
        <div
          className="absolute inset-0 mix-blend-soft-light transition-opacity duration-[2400ms]"
          style={{
            ...mask,
            opacity: Math.min(1, daylight.light * glow),
            background: `radial-gradient(circle at ${art.focus.x * 100 - 6}% ${art.focus.y * 100 - 4}%, rgba(255,244,214,.95), rgba(255,236,190,0) 26%), linear-gradient(118deg, rgba(255,246,222,.7), rgba(255,246,222,0) 42%)`,
          }}
        />
      </div>
    </Tag>
  )
}

/**
 * A plant whose painting changes with a crossfade instead of a hard cut.
 * The outgoing painting fades out beneath the incoming one, so a posture or
 * stage swap reads as a breath rather than a jump-cut. Everything else is
 * handed straight to `Plant`, so framing, shadow and light stay identical.
 */
export function CrossFadePlant({ duration = 1200, art, style, ...rest }: PlantProps & { duration?: number }) {
  const [current, setCurrent] = useState<Art>(art)
  const [leaving, setLeaving] = useState<Art | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (current.cutout === art.cutout) return
    setLeaving(current)
    setCurrent(art)
    // the timer must survive the re-render this very effect triggers
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLeaving(null), duration)
  }, [art, current, duration])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <>
      {leaving && (
        <Plant
          key={`out-${leaving.cutout}`}
          {...rest}
          art={leaving}
          style={{ ...style, animation: `pt-art-out ${duration}ms ease both`, pointerEvents: 'none' }}
        />
      )}
      <Plant
        key={`in-${current.cutout}`}
        {...rest}
        art={current}
        style={{ ...style, animation: `pt-art-in ${duration}ms ease both` }}
      />
    </>
  )
}

/** A detail of the artwork (e.g. the sunflower's bud) for archive memories. */
export function ArtDetail({ art, at, className = '' }: { art: Art; at: { x: number; y: number; zoom: number }; className?: string }) {
  const ratio = art.aspect ?? LEGACY_RATIO
  return (
    <div className={`relative overflow-hidden ${className}`} aria-hidden>
      <img
        src={art.cutout}
        alt=""
        className="absolute max-w-none"
        style={{
          width: `${at.zoom * 100}%`,
          left: `${50 - at.x * at.zoom * 100}%`,
          top: `${50 - at.y * at.zoom * (100 / ratio)}%`,
        }}
      />
    </div>
  )
}

/** Mist rising from the lower edge — stems dissolve into air rather than being cut. */
export function Mist({ height = 30, strength = 0.9 }: { height?: number; strength?: number }) {
  return (
    <div
      aria-hidden
      className="pt-mist pointer-events-none absolute inset-x-[-10%] bottom-0"
      style={{
        height: `${height}%`,
        background: `linear-gradient(to top, rgba(240,229,210,${strength}) 0%, rgba(240,229,210,${strength * 0.62}) 34%, rgba(240,229,210,0) 100%)`,
      }}
    />
  )
}

export function Vignette() {
  return <div aria-hidden className="pointer-events-none absolute inset-0" style={{ boxShadow: 'inset 0 0 80px 10px rgba(236,222,198,.55)' }} />
}

/**
 * The whole living picture of one plant: wall, light breathing at the pace of
 * its posture, the artwork, mist and air. Garden, Window, Detail and Sit all
 * use this so the plant never changes between spaces.
 */
export function PlantStage({
  art,
  next,
  daylight,
  posture,
  scale = 1,
  dx = 0,
  dy = 0,
  mist = 34,
  onPlant,
  label,
  arrive = true,
  look,
  children,
}: {
  art: Art
  /** a keyframe crossfading in over the current one (0 → 1) */
  next?: { art: Art; mix: number }
  daylight: Daylight
  posture: PostureId
  scale?: number
  dx?: number
  dy?: number
  mist?: number
  onPlant?: () => void
  label?: string
  arrive?: boolean
  look?: Look
  children?: ReactNode
}) {
  const p = postureById(posture)
  const still = look?.still
  const mix = next?.mix ?? 0
  // the incoming picture settles in before the outgoing one leaves, so the plant never thins out
  const ease = (x: number) => {
    const c = Math.min(1, Math.max(0, x))
    return c * c * (3 - 2 * c)
  }
  const layer = (a: Art, opacity: number, active: boolean) => {
    const f = a.frame
    return (
      <Plant
        key={a.cutout}
        art={a}
        daylight={daylight}
        h={f.h * scale}
        x={`calc(50cqw + ${f.dx + dx}cqh)`}
        y={f.y * scale + dy}
        tilt={p.tilt * 0.5}
        glow={p.light}
        swayDuration={p.breath * 2.2}
        onClick={active ? onPlant : undefined}
        label={label}
        look={look}
        style={opacity < 1 ? { opacity, pointerEvents: active ? undefined : 'none' } : undefined}
      />
    )
  }
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Wall daylight={daylight} position="22% 30%" breath={still ? undefined : { duration: p.breath, high: p.glow * 0.45 }} />
      <div className={`absolute inset-0 ${arrive ? 'pt-arrive' : ''}`}>
        {layer(art, next ? 1 - ease((mix - 0.4) / 0.6) : 1, mix < 0.5)}
        {next && layer(next.art, ease(mix / 0.6), mix >= 0.5)}
      </div>
      <Mist height={mist} />
      <Air daylight={daylight} />
      <Vignette />
      {children}
    </div>
  )
}

/** A tapering ink stroke, like the tail of a brush. */
export function Stroke({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 6" preserveAspectRatio="none" className={className} aria-hidden>
      <path d="M1 3.4C22 2.2 54 2 84 2.6c14 .3 26 .9 35 1.2-9 .5-21 .9-35 1C54 5 22 4.6 1 3.4Z" fill="currentColor" />
    </svg>
  )
}

/** The page's one action: words resting on a single brush stroke. */
export function InkButton({ children, onClick, disabled, className = '' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`group relative inline-flex flex-col items-start py-2 text-[15px] font-light tracking-[0.2em] text-ink transition-opacity duration-700 disabled:cursor-default disabled:opacity-30 ${className}`}
    >
      <span>{children}</span>
      <Stroke className="mt-2 h-[5px] w-[62%] min-w-12 text-umber/70 transition-all duration-1000 ease-out group-enabled:group-hover:w-full group-enabled:group-active:w-full" />
    </button>
  )
}
