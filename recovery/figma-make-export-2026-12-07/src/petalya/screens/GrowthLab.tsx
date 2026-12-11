import { useState } from 'react'
import { useT } from '../i18n'
import { BOUNDS, CYCLE_DAYS, DAY, visualStageDays, visualStageOf, type Mode } from '../lifecycle'
import { POSTURES, type PostureId } from '../postures'
import { artFor, SPECIES } from '../species'
import { PageHead, PaperGround, Section } from '../ui'

const sp = SPECIES.sunflower

/** Proposed deltas for the "at a glance" test; the current app uses ±1.6–2.6°. */
const TILT: Record<PostureId, number> = { flourishing: 4, poised: 0, resting: -7 }
const LIGHT: Record<PostureId, number> = { flourishing: 1.06, poised: 1, resting: 0.99 }
const COOL: Record<PostureId, number> = { flourishing: 0, poised: 0, resting: -2 }

/** Paper/light experiments: background alone is a weak (and risky) cue; plant-local light is stronger. */
type Scheme = 'posture' | 'plant' | 'paper' | 'both'
/** A low-opacity tint over the paper keeps the painting's contrast; replacing the ground washes it out. */
const PAPER: Record<PostureId, string> = {
  flourishing: 'rgba(214, 164, 92, .14)',
  poised: 'rgba(214, 196, 150, .06)',
  resting: 'rgba(120, 132, 108, .10)',
}
const GLOW: Record<PostureId, string> = {
  flourishing: 'radial-gradient(closest-side, rgba(236,196,120,.46), rgba(236,196,120,0))',
  poised: 'radial-gradient(closest-side, rgba(236,196,120,.22), rgba(236,196,120,0))',
  resting: 'radial-gradient(closest-side, rgba(125,122,94,.08), rgba(125,122,94,0))',
}

const ease = (x: number) => x * x * (3 - 2 * x)
const clamp01 = (x: number) => Math.max(0, Math.min(1, x))

function PlantFigure({
  stage,
  posture,
  scale = 1,
  day,
  mode,
  scheme = 'posture',
  className = '',
}: {
  stage: number
  posture: PostureId
  scale?: number
  day: number
  mode: Mode
  scheme?: Scheme
  className?: string
}) {
  const art = artFor(sp, stage, posture) ?? sp.art
  const days = CYCLE_DAYS[mode]
  const p = (day - 0.5) / days
  const b = BOUNDS[mode]
  const start = b[stage]
  const end = b[stage + 1] ?? 1
  const tIn = clamp01((p - start) / Math.max(0.0001, end - start))
  const grow = 1 + 0.01 * ease(tIn)
  const paper = scheme === 'paper' || scheme === 'both'
  const plant = scheme === 'plant' || scheme === 'both'
  return (
    <div className={`relative flex items-end justify-center overflow-hidden ${className}`}>
      {paper && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: PAPER[posture], mixBlendMode: 'multiply' }}
        />
      )}
      {(scheme === 'plant' || scheme === 'both') && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[18%] h-[52%] w-[86%] -translate-x-1/2 rounded-full"
          style={{ background: GLOW[posture], filter: 'blur(18px)' }}
        />
      )}
      <div className="flex h-full w-full items-end justify-center">
        <img
          src={art.cutout}
          alt=""
          draggable={false}
          className="h-full w-auto max-w-none select-none object-contain"
          style={{
            transform: `rotate(${TILT[posture]}deg) scale(${scale * grow})`,
            transformOrigin: '50% 96%',
            filter: plant
              ? `brightness(${LIGHT[posture]}) hue-rotate(${COOL[posture]}deg)`
              : 'none',
            transition: 'transform 700ms cubic-bezier(.2,.8,.2,1), filter 700ms ease',
          }}
        />
      </div>
    </div>
  )
}

export function GrowthLab() {
  const { t } = useT()
  const [mode, setMode] = useState<Mode>('virtual')
  const [day, setDay] = useState(18)
  const [posture, setPosture] = useState<PostureId>('poised')
  const [scheme, setScheme] = useState<Scheme>('posture')
  const [far, setFar] = useState(false)
  const days = CYCLE_DAYS[mode]
  const stage = visualStageOf({ sownAt: 0, mode }, (day - 0.5) * DAY)
  const b = BOUNDS[mode]
  const start = b[stage]
  const end = b[stage + 1] ?? 1
  const tIn = clamp01(((day - 0.5) / days - start) / Math.max(0.0001, end - start))
  const grow = 1 + 0.01 * ease(tIn)
  const span = visualStageDays(mode, stage)
  const chip = (on: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-light tracking-[0.08em] transition ${on ? 'border-umber/60 bg-ochre/10 text-ink' : 'border-ink/12 text-ink-soft hover:border-ink/30'}`

  return (
    <PaperGround>
      <PageHead
        title={t('生长与姿态实验', 'Growth & posture lab')}
        sub={t('只用现有素材，先验证幅度；叶片下垂与花瓣开合需要分层后才能预览。', 'Calibrating deltas with current art only; leaf droop and petal opening need a layer split.')}
      />

      <Section className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['virtual', 'natural'] as Mode[]).map((m) => (
            <button key={m} className={chip(mode === m)} onClick={() => setMode(m)}>
              {m === 'virtual' ? t('虚拟 35 日', 'Virtual 35d') : t('自然 85 日', 'Natural 85d')}
            </button>
          ))}
          <button className={chip(far)} onClick={() => setFar((v) => !v)}>
            {far ? t('近看', 'Near') : t('1 米测试', '1m test')}
          </button>
        </div>

        <div className="mt-4">
          <input
            type="range"
            min={1}
            max={days}
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
            className="w-full accent-umber"
            aria-label={t('日期', 'Day')}
          />
          <div className="mt-1 flex justify-between text-[10.5px] font-light tracking-[0.08em] text-ink-faint">
            <span>{t(`第 ${day} 日`, `Day ${day}`)}</span>
            <span>
              {t(`阶段 ${stage + 1} / ${sp.stages.length}`, `Stage ${stage + 1} / ${sp.stages.length}`)} ·{' '}
              {t(`第 ${span.start}–${span.end} 日`, `d${span.start}–${span.end}`)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex gap-1.5" role="radiogroup" aria-label={t('姿态', 'Posture')}>
          {POSTURES.map((x) => (
            <button
              key={x.id}
              role="radio"
              aria-checked={posture === x.id}
              className={chip(posture === x.id)}
              onClick={() => setPosture(x.id)}
            >
              {t(x.name, x.en)}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10.5px] font-light tracking-[0.12em] text-ink-faint">{t('背景与光线', 'Light & ground')}</span>
          {(
            [
              ['posture', t('仅姿态', 'Pose only')],
              ['plant', t('植物光', 'Plant light')],
              ['paper', t('纸面光', 'Paper light')],
              ['both', t('两者', 'Both')],
            ] as [Scheme, string][]
          ).map(([k, label]) => (
            <button key={k} className={chip(scheme === k)} onClick={() => setScheme(k)}>
              {label}
            </button>
          ))}
        </div>

        <div className={`mt-3 transition-all duration-700 ${far ? 'scale-[0.42] origin-center' : ''}`}>
          <div className="relative h-[420px] overflow-hidden rounded-[3px] bg-paper-deep/30">
            <PlantFigure stage={stage} posture={posture} day={day} mode={mode} scheme={scheme} className="h-full w-full" />
          </div>
        </div>

        <p className="mt-3 text-[11px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint">
          {t(
            `阶段内进度 ${(tIn * 100).toFixed(0)}% · 缩放 ${grow.toFixed(4)}× · 倾角 ${TILT[posture]}° · 光 ${LIGHT[posture]}×`,
            `In-stage ${Math.round(tIn * 100)}% · scale ${grow.toFixed(4)}× · tilt ${TILT[posture]}° · light ${LIGHT[posture]}×`,
          )}
        </p>
      </Section>

      <Section title={t('三态并排（同一阶段、同一日）', 'Three postures, same stage and day')} className="mt-6 pb-[max(40px,5cqh)]">
        <div className="grid grid-cols-3 gap-2">
          {POSTURES.map((x) => (
            <div key={x.id} className="rounded-[3px] border border-ink/10">
              <div className="h-[150px] bg-paper-deep/25">
                <PlantFigure stage={stage} posture={x.id} day={day} mode={mode} scheme={scheme} className="h-full w-full" />
              </div>
              <p className="px-2 py-2 text-[10.5px] font-light tracking-[0.1em] text-ink-soft">
                {t(x.name, x.en)} · {TILT[x.id]}°
              </p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] font-light leading-[1.8] text-ink-faint">
          {t(
            '把手机拿远一米看这三张：若仍能一眼分出静养，幅度就够；分不出就继续加，不要靠光效。',
            'Hold the phone at one metre: if resting is still obvious, the deltas are enough; if not, increase them rather than adding light.',
          )}
        </p>
      </Section>
    </PaperGround>
  )
}
