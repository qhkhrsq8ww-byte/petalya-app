import { useState, type ReactNode } from 'react'
import { useLight } from '../daylight'
import { dayOf, hesitationLeft, isComplete, logicalStageOf, lookOf, progressOf, visualStageOf, type Sown } from '../lifecycle'
import { useT, zhNumber, type Text } from '../i18n'
import { postureById, type PostureId } from '../postures'
import { Air, ArtDetail, Mist, PlantStage, Vignette, Wall } from '../Scene'
import { artFor, daysText, type Species } from '../species'
import { useNow, useStore, type Mode } from '../store'
import { PageHead } from '../ui'

/** The living picture at the top of a detail page; the back stroke rests over it. */
export function Hero({
  species,
  stage,
  posture,
  complete = false,
  frozen = false,
  height = 54,
  scale = 0.9,
  right,
  onBack,
  children,
}: {
  species: Species
  stage: number
  posture: PostureId
  complete?: boolean
  frozen?: boolean
  height?: number
  scale?: number
  right?: ReactNode
  onBack?: () => void
  children?: ReactNode
}) {
  return (
    <div className="relative shrink-0 [container-type:size]" style={{ height: `${height}cqh` }}>
      <StagePicture species={species} stage={stage} posture={posture} complete={complete} frozen={frozen} scale={scale} dy={3} mist={58} arrive={false} compact />
      <div className="absolute inset-x-0 top-0 z-10">
        <PageHead onBack={onBack} right={right} />
      </div>
      {children}
    </div>
  )
}

/**
 * The one way a plant is pictured anywhere in the app: the stage's own
 * artwork, carried by the posture. When a stage has no artwork yet it says
 * so plainly — another stage's picture is never borrowed.
 */
export function StagePicture({
  species,
  stage,
  posture,
  complete = false,
  frozen = false,
  scale = 1,
  dy = 0,
  mist = 34,
  onPlant,
  label,
  arrive = true,
  compact = false,
  children,
}: {
  species: Species
  stage: number
  posture: PostureId
  complete?: boolean
  frozen?: boolean
  scale?: number
  dy?: number
  mist?: number
  onPlant?: () => void
  label?: string
  arrive?: boolean
  compact?: boolean
  children?: ReactNode
}) {
  const d = useLight()
  const baseArt = artFor(species, stage)
  // Only the sixth sunflower visual stage has approved posture-specific PNGs.
  // All other lifecycle stages keep their own original artwork unchanged.
  const art = baseArt && species.id === 'sunflower' && stage === 5
    ? { ...baseArt, cutout: `/art/sunflower/living-states/sunflower-06-${posture}.png`, ink: undefined }
    : baseArt
  if (art) {
    return (
      <PlantStage art={art} daylight={d} posture={posture} look={lookOf(complete, frozen)} scale={scale} dy={dy} mist={mist} onPlant={onPlant} label={label} arrive={arrive}>
        {children}
      </PlantStage>
    )
  }
  return (
    <MissingStage species={species} stage={stage} posture={posture} still={complete || frozen} onPlant={onPlant} label={label} compact={compact}>
      {children}
    </MissingStage>
  )
}

/**
 * A stage without artwork: an empty mount on the same lit wall. The posture
 * still breathes through the light, so posture and stage stay independent.
 */
export function MissingStage({
  species,
  stage,
  posture,
  still = false,
  onPlant,
  label,
  compact = false,
  children,
}: {
  species: Species
  stage: number
  posture: PostureId
  still?: boolean
  onPlant?: () => void
  label?: string
  compact?: boolean
  children?: ReactNode
}) {
  const { t, zh } = useT()
  const d = useLight()
  const p = postureById(posture)
  const st = species.stages[stage]
  const Tag = onPlant ? 'button' : 'div'
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Wall daylight={d} position="22% 30%" breath={still ? undefined : { duration: p.breath, high: p.glow * 0.45 }} dim={0.25} />
      <Tag
        type={onPlant ? 'button' : undefined}
        onClick={onPlant}
        aria-label={label}
        className="absolute left-1/2 top-[46%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center border border-ink/15 bg-paper/50 text-center shadow-[inset_0_0_0_5px_rgba(243,233,216,.6),inset_0_0_0_6px_rgba(110,74,46,.12)] backdrop-blur-[1px]"
        style={{ width: compact ? '46cqh' : '30cqh', minWidth: 150, maxWidth: '64cqw', padding: compact ? '7cqh 0 6cqh' : '6cqh 0 5cqh' }}
      >
        <span className="text-[10.5px] font-light tracking-[0.3em] text-ink-faint [:lang(en)_&]:tracking-[0.06em]">{t(`第${zhNumber(stage + 1)}阶段`, `Stage ${stage + 1}`)}</span>
        <span className={`mt-3 text-ink ${zh ? 'pt-vertical text-[18px] font-light tracking-[0.4em]' : 'font-latin text-[20px] italic'}`}>{t(st.name)}</span>
        <span className="mt-4 rounded-[2px] border border-umber/45 px-2 py-0.5 text-[10px] tracking-[0.2em] text-umber [:lang(en)_&]:tracking-[0.04em]">{t('画作待补', 'Artwork pending')}</span>
      </Tag>
      <Mist height={30} strength={0.6} />
      <Air daylight={d} />
      <Vignette />
      {children}
    </div>
  )
}

/** A small square of a plant at a stage — or an honest blank when the stage has no artwork. */
export function StageThumb({ species, stage, posture = 'poised', className = '', faded = false }: { species: Species; stage: number; posture?: PostureId; className?: string; faded?: boolean }) {
  const { t } = useT()
  const art = artFor(species, stage, posture)
  if (art) return <ArtDetail art={art} at={{ ...art.focus, zoom: 1.5 }} className={`${className} ${faded ? 'saturate-[.5] sepia-[.3]' : ''}`} />
  return (
    <div className={`grid place-items-center border border-dashed border-ink/20 bg-paper/60 text-center ${className}`} title={t('画作待补', 'Artwork pending')}>
      <span className="px-1 text-[9.5px] font-light leading-snug tracking-[0.1em] text-ink-faint [:lang(en)_&]:tracking-normal">
        {t(species.stages[stage].name)}
        <span className="mt-0.5 block text-umber/80">{t('待补', 'pending')}</span>
      </span>
    </div>
  )
}

/** A 题签: the name set vertically in the empty upper-left of a picture. */
export function VerticalTitle({ name, lines = [], whisper }: { name: string; lines?: string[]; whisper?: ReactNode }) {
  const { zh } = useT()
  if (!zh) {
    return (
      <div className="max-w-[52%]">
        <h1 className="font-latin text-[30px] italic leading-none text-ink">{name}</h1>
        <div className="mt-3 space-y-1 text-[12px] font-light tracking-[0.04em] text-ink-soft">
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
          {whisper}
        </div>
      </div>
    )
  }
  return (
    <div className="flex gap-[14px]">
      <h1 className="pt-vertical text-[20px] font-light leading-none tracking-[0.5em] text-ink">{name}</h1>
      <div className="pt-vertical mt-[4px] flex items-start gap-[14px] text-[11px] font-light leading-none tracking-[0.4em] text-ink-soft/80">
        {lines.map((l) => (
          <span key={l}>{l}</span>
        ))}
        {whisper}
      </div>
    </div>
  )
}

/** The posture, said once when the plant is touched, then gone. Never a level. */
export function useWhisper(posture: PostureId) {
  const { t, zh } = useT()
  const [n, setN] = useState(0)
  const p = postureById(posture)
  const node =
    n > 0 ? (
      <span key={n} className={zh ? 'flex gap-[14px]' : 'block'} style={{ animation: 'pt-whisper 6s ease forwards' }}>
        <span className="text-umber">{t(p.name, p.en)}</span>
        {zh ? <span>{p.line}</span> : <span className="block">{p.lineEn}</span>}
      </span>
    ) : null
  return { node, touch: () => setN((x) => x + 1) }
}

export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang } = useStore()
  return (
    <div className={`flex items-center gap-1 text-[11.5px] font-light tracking-[0.12em] ${className}`} role="group" aria-label="Language">
      {(['zh', 'en'] as const).map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className="mx-1 text-ink-faint/50">/</span>}
          <button
            type="button"
            onClick={() => setLang(l)}
            aria-pressed={lang === l}
            className={`px-1 py-2 transition-colors duration-700 ${lang === l ? 'text-ink' : 'text-ink-faint hover:text-ink-soft'}`}
          >
            {l === 'zh' ? '中' : 'EN'}
          </button>
        </span>
      ))}
    </div>
  )
}

const PROMISES: Text[] = [
  { zh: '所有健康数据仅在本地处理，仅用于植物状态演算，绝不上传或公开。', en: 'All health data is processed locally, used only to calculate plant states, and never uploaded or made public.' },
  { zh: '只映照为三种生命姿态：生机、舒展、静养。', en: 'It is only reflected as one of three postures: Flourishing, Poised, Resting.' },
  { zh: '不会让植物跳过、倒退或重置生命阶段。', en: 'It never makes a plant skip, reverse or restart a stage.' },
  { zh: '不呈现分数，也不作任何诊断。', en: 'No scores, and never a diagnosis.' },
  { zh: '随时可以管理或撤销，撤销后植物循自己的节律生长。', en: 'Manage or revoke it any time; your plants then keep their own rhythm.' },
]

export function HealthPromises({ className = '' }: { className?: string }) {
  const { t } = useT()
  return (
    <ul className={`space-y-3 ${className}`}>
      {PROMISES.map((p) => (
        <li key={p.en} className="flex gap-3 text-[13px] font-light leading-[1.8] tracking-[0.04em] text-ink-soft">
          <span aria-hidden className="mt-[0.85em] h-px w-3 shrink-0 bg-umber/50" />
          {t(p)}
        </li>
      ))}
    </ul>
  )
}

export const HEALTH_TYPES: { id: 'activity' | 'sleep' | 'heart'; name: Text; hint: Text }[] = [
  { id: 'activity', name: { zh: '步数 · 活动情况', en: 'Steps · Activity' }, hint: { zh: '了解日常活动量，反映身体的活动状态。', en: 'Understand daily activity and reflect how active your body is.' } },
  { id: 'sleep', name: { zh: '睡眠时间 · 休息情况', en: 'Sleep duration · Rest' }, hint: { zh: '了解睡眠时长，反映身体的休息情况。', en: 'Understand sleep duration and reflect how well your body rests.' } },
  { id: 'heart', name: { zh: '心率 · 身体状态', en: 'Heart rate · Body state' }, hint: { zh: '结合静息心率等数据，观察身体状态的变化。', en: 'Observe changes in your body using resting heart rate and related data.' } },
]

export const modeName = (m: Mode): Text => (m === 'virtual' ? { zh: '虚拟模式', en: 'Virtual' } : { zh: '自然模式', en: 'Natural' })

/** Two modes, described in the species' own terms. Days appear only where confirmed. */
export function ModeChoice({ species, value, onChange }: { species: Species; value: Mode | null; onChange: (m: Mode) => void }) {
  const { t, zh } = useT()
  const days = value ? daysText(species, value) : null
  return (
    <div role="radiogroup" aria-label={t('生长模式', 'Growth mode')}>
      <div className="flex items-baseline gap-7">
        {(['virtual', 'natural'] as Mode[]).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={value === k}
            onClick={() => onChange(k)}
            className={`text-[22px] font-light tracking-[0.2em] transition-colors duration-700 [:lang(en)_&]:tracking-[0.02em] ${
              value === k ? 'text-ink' : value ? 'text-ink-faint hover:text-ink-soft' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {zh ? (
              <>
                {k === 'virtual' ? '虚拟' : '自然'}
                <span className="text-[13px] tracking-[0.1em]">模式</span>
              </>
            ) : (
              <span className="font-latin italic">{k === 'virtual' ? 'Virtual' : 'Natural'}</span>
            )}
          </button>
        ))}
      </div>
      <p key={value ?? 'none'} className="mt-3 min-h-[3.6em] text-[13px] font-light leading-[1.85] tracking-[0.05em] text-ink-soft" style={{ animation: 'pt-fade-in 1.2s ease both' }}>
        {value ? t(species.modes[value]) : ''}
        {value && (
          <span className="mt-1 block text-[10.5px] tracking-[0.14em] text-ink-faint">
            {days ? t(days) : t(`周期循${species.name.zh}自身的节律`, `Its cycle follows the ${species.name.en.toLowerCase()}’s own rhythm`)}
          </span>
        )}
      </p>
    </div>
  )
}

/** Everything about a sown plant at this moment, derived from time alone. */
export function useLife(g: Sown & { giftFrozenAt?: number }, frozenAt?: number) {
  const real = useNow()
  // A pending gift invitation freezes the plant at the exact moment it was sent.
  const freezeAt = frozenAt ?? g.giftFrozenAt
  const now = freezeAt !== undefined ? Math.min(real, freezeAt) : real
  const stage = visualStageOf(g, now)
  const complete = isComplete(g, now)
  return {
    now,
    stage,
    visualStage: stage,
    logicalStage: logicalStageOf(g, now),
    complete,
    day: dayOf(g, now),
    progress: progressOf(g, now),
    hesitation: hesitationLeft(g, now),
  }
}

/** A thin thread of a life so far — a position, never a score. */
export function LifeThread({ progress, className = '' }: { progress: number; className?: string }) {
  return (
    <div className={`relative h-px ${className}`} style={{ background: 'linear-gradient(90deg, rgba(58,44,32,.08), rgba(58,44,32,.2) 12%, rgba(58,44,32,.2) 88%, rgba(58,44,32,.08))' }}>
      <span className="absolute inset-y-0 left-0 bg-umber/60 transition-all duration-[2000ms]" style={{ width: `${progress * 100}%` }} />
      <span aria-hidden className="absolute top-[-3px] h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-umber/80 shadow-[0_0_8px_2px_rgba(240,200,130,.5)] transition-all duration-[2000ms]" style={{ left: `${progress * 100}%` }} />
    </div>
  )
}
