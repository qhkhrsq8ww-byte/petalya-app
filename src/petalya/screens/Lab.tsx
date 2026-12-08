import { useEffect, useState } from 'react'
import { asset, SUNFLOWER_ASSET_FILES } from '../assets'
import { useLight } from '../daylight'
import { useT } from '../i18n'
import { CYCLE_DAYS, DAY, growthOf, stageDays, stageOf, type Growth, type Mode } from '../lifecycle'
import { POSTURES, type PostureId } from '../postures'
import { PlantStage } from '../Scene'
import { artFor, frameFor, growthFrames, SPECIES } from '../species'
import { PageHead, PaperGround, Section } from '../ui'

const sp = SPECIES.sunflower
const range = (r: { start: number; end: number }) => (r.start === r.end ? `第 ${r.start} 日` : `${r.start}–${r.end} 日`)
const rangeEn = (r: { start: number; end: number }) => (r.start === r.end ? `d${r.start}` : `d${r.start}–${r.end}`)
const N = sp.stages.length

/**
 * Sunflower lifecycle check. Everything here uses the same stage data,
 * timing and renderer as Garden, Window, Detail and Archive.
 */
export function Lab() {
  const { t, zh } = useT()
  const d = useLight()
  const [stage, setStage] = useState(2)
  const [posture, setPosture] = useState<PostureId>('poised')
  const [mode, setMode] = useState<Mode>('virtual')
  const [day, setDay] = useState(1)
  /** day-level position inside the stage; undefined shows the stage's standard painting */
  const [growth, setGrowth] = useState<Growth | undefined>(undefined)
  const [playing, setPlaying] = useState(false)
  const [assetView, setAssetView] = useState<'source' | 'app'>('source')
  const days = CYCLE_DAYS[mode]

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setDay((x) => {
        const next = x >= days ? 1 : x + 1
        const g = growthOf({ sownAt: 0, mode }, (next - 0.5) * DAY)
        setStage(g.stage)
        setGrowth(g)
        return next
      })
    }, mode === 'virtual' ? 260 : 120)
    return () => window.clearInterval(id)
  }, [playing, mode, days])

  const pickDay = (x: number) => {
    setDay(x)
    const g = growthOf({ sownAt: 0, mode }, (x - 0.5) * DAY)
    setStage(g.stage)
    setGrowth(g)
  }
  const pickStage = (i: number) => {
    setStage(i)
    setGrowth(undefined)
  }
  const frame = frameFor(sp, stage, posture, growth?.stage === stage ? growth.t : undefined, growth?.days)
  const shown = frame
  const dominant = shown && (shown.next && shown.next.mix >= 0.5 ? shown.next.art : shown.art)
  const keyframes = growthFrames(sp, stage, posture)
  const span = stageDays(mode, stage)
  const frameDay = (at: number) => span.start + Math.round(at * (span.end - span.start + 1))
  const done = sp.stages.filter((_, i) => artFor(sp, i)).length
  const chip = (on: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-light tracking-[0.08em] transition ${on ? 'border-umber/60 bg-ochre/10 text-ink' : 'border-ink/12 text-ink-soft hover:border-ink/30'}`

  return (
    <PaperGround>
      <PageHead title="Sunflower Asset Review" sub={t('内部验收 · 01 至 08 全阶段三态按日生长', 'Internal review · day-by-day growth in three states across stages 01–08')} />

      <Section className="mt-6">
        <p className="text-[12.5px] font-light leading-[1.9] tracking-[0.04em] text-ink-soft">
          {t(`正式映射 ${done} / ${N} · 以下图片直接读取 App 的正式映射，不使用验收目录或旧素材。`, `Formal mapping ${done} / ${N} · Images below are read directly from the App manifest, not the review folder or legacy assets.`)}
        </p>
        <div className="mt-4 flex gap-2" role="radiogroup" aria-label={t('验收视图', 'Review view')}>
          <button type="button" role="radio" aria-checked={assetView === 'source'} onClick={() => setAssetView('source')} className={chip(assetView === 'source')}>
            {t('原始素材', 'Source asset')}
          </button>
          <button type="button" role="radio" aria-checked={assetView === 'app'} onClick={() => setAssetView('app')} className={chip(assetView === 'app')}>
            {t('App 实际效果', 'Live App rendering')}
          </button>
        </div>
      </Section>

      {/* selected asset at a large inspection size */}
      <Section className="mt-5">
        <div className="relative mx-auto aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-[#EDEBE3] [container-type:size]" data-review-stage={stage + 1}>
          {assetView === 'source' ? (
            <img src={dominant!.cutout} alt={`${String(stage + 1).padStart(2, '0')} ${t(sp.stages[stage].name)}`} className="absolute inset-0 h-full w-full object-contain" />
          ) : (
            <PlantStage art={shown!.art} next={shown!.next} daylight={d} posture={posture} arrive={false} mist={30} />
          )}
          <p className="absolute left-3 top-3 rounded-full bg-paper/80 px-2.5 py-1 text-[10.5px] font-light tracking-[0.1em] text-ink-soft backdrop-blur-sm">
            {String(stage + 1).padStart(2, '0')} · {t(sp.stages[stage].name)} · {growth?.stage === stage ? t(`第 ${day} 日`, `Day ${day}`) : t('正式映射', 'FORMAL')}
            {shown?.next && ` · ${t('过渡', 'crossfade')} ${Math.round(shown.next.mix * 100)}%`}
          </p>
        </div>
        <p className="mt-3 text-[12px] font-light leading-[1.8] tracking-[0.04em] text-ink-soft">{t(sp.stages[stage].line)}</p>
        {keyframes.length > 1 && (
          <div className="mt-4">
            <p className="text-[10.5px] font-light tracking-[0.1em] text-ink-faint">
              {t(`本阶段关键帧 · ${mode === 'virtual' ? '虚拟' : '自然'}模式第 ${span.start}–${span.end} 日`, `Keyframes · ${mode === 'virtual' ? 'virtual' : 'natural'} days ${span.start}–${span.end}`)}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {keyframes.map((k, i) => {
                const active = dominant?.cutout === k.art.cutout
                return (
                  <button key={k.art.cutout} type="button" onClick={() => pickDay(frameDay(k.at))} className="text-left">
                    <span className={`relative block aspect-[4/5] overflow-hidden rounded-[2px] bg-[#EDEBE3] ${active ? 'ring-1 ring-umber/70' : 'ring-1 ring-ink/8'}`}>
                      <img src={k.art.cutout} alt="" className="absolute inset-0 h-full w-full object-contain" />
                    </span>
                    <span className="mt-1.5 block text-[10px] font-light tracking-[0.06em] text-ink-soft">
                      {i === keyframes.length - 1 ? t('标准帧', 'Standard') : t(`关键帧 ${i + 1}`, `Keyframe ${i + 1}`)} · {t(`第 ${frameDay(k.at)} 日起`, `from d${frameDay(k.at)}`)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
        <div className="pt-scroll -mx-8 mt-4 flex gap-2 overflow-x-auto px-8 pb-1" role="radiogroup" aria-label={t('阶段', 'Stage')}>
          {sp.stages.map((st, i) => (
            <button key={st.id} type="button" role="radio" aria-checked={i === stage} onClick={() => pickStage(i)} className={chip(i === stage)}>
              {i + 1} {t(st.name)}
              {!artFor(sp, i) && <span className="ml-1 text-umber/70">·</span>}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2" role="radiogroup" aria-label={t('姿态', 'Posture')}>
          {POSTURES.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={p.id === posture} onClick={() => setPosture(p.id)} className={chip(p.id === posture)}>
              {zh ? `${p.name} · ${p.en}` : p.en}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint">{t(POSTURES.find((p) => p.id === posture)!.line, POSTURES.find((p) => p.id === posture)!.lineEn)}</p>
      </Section>

      {/* all formal assets on one neutral ground */}
      <Section title={t('八阶段正式素材', 'Eight formal assets')} className="mt-9">
        <div className="grid grid-cols-2 gap-x-3 gap-y-5">
          {sp.stages.map((st, i) => {
            const art = artFor(sp, i)
            const formal = art?.cutout === asset(SUNFLOWER_ASSET_FILES[i])
            return (
              <button key={st.id} type="button" onClick={() => pickStage(i)} className="text-left" aria-label={`${String(i + 1).padStart(2, '0')} ${t(st.name)}`}>
                <span className={`relative block aspect-[4/5] overflow-hidden rounded-[2px] bg-[#EDEBE3] ${i === stage ? 'ring-1 ring-umber/70' : 'ring-1 ring-ink/8'}`}>
                  {art && (assetView === 'source' ? (
                    <img src={art.cutout} alt="" className="absolute inset-0 h-full w-full object-contain" />
                  ) : (
                    <span className="absolute inset-0 [container-type:size]"><PlantStage art={artFor(sp, i, posture)!} daylight={d} posture={posture} arrive={false} mist={24} /></span>
                  ))}
                </span>
                <span className="mt-2 flex items-baseline justify-between gap-2 text-[10px] font-light tracking-[0.06em] text-ink-soft">
                  <span>
                  {String(i + 1).padStart(2, '0')} {t(st.name)}
                  </span>
                  <span className={formal ? 'text-[#65704c]' : 'text-umber'}>{formal ? t('正式', 'FORMAL') : t('非正式', 'OTHER')}</span>
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-[11px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint">{t('原始素材视图统一使用 #EDEBE3 中性背景、保持 4:5 原始比例并完整显示，不裁切、不拉伸。轻触任一阶段可在上方单独查看大图。', 'Source view uses one #EDEBE3 neutral ground, preserves the original 4:5 ratio, and shows every canvas uncropped and unstretched. Select a stage to inspect it above.')}</p>
      </Section>

      {/* whole cycle */}
      <Section title={t('完整生命周期', 'Whole lifecycle')} className="mt-9">
        <div className="flex gap-2">
          {(['virtual', 'natural'] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m)
                setDay(1)
                setStage(0)
                setGrowth(undefined)
              }}
              className={chip(mode === m)}
            >
              {m === 'virtual' ? t('虚拟 · 35 天', 'Virtual · 35 days') : t('自然 · 85 天', 'Natural · 85 days')}
            </button>
          ))}
          <button type="button" onClick={() => setPlaying((x) => !x)} className={`${chip(playing)} ml-auto`}>
            {playing ? t('暂停', 'Pause') : t('播放', 'Play')}
          </button>
        </div>
        <div className="mt-4 flex h-[8px] gap-[2px]" aria-hidden>
          {sp.stages.map((st, i) => {
            const r = stageDays(mode, i)
            return <span key={st.id} className={`h-full rounded-[1px] ${i === stage ? 'bg-umber/70' : artFor(sp, i) ? 'bg-ochre/40' : 'bg-ink/12'}`} style={{ width: `${((r.end - r.start + 1) / days) * 100}%` }} />
          })}
        </div>
        <input
          type="range"
          min={1}
          max={days}
          value={Math.min(day, days)}
          onChange={(e) => pickDay(Number(e.target.value))}
          aria-label={t('生长日', 'Day')}
          className="mt-3 w-full accent-[#6e4a2e]"
        />
        <p className="mt-1 text-[11.5px] font-light tracking-[0.08em] text-ink-soft">
          {t(`第 ${day} 日 / ${days} 日 · ${sp.stages[stageOf({ sownAt: 0, mode }, (day - 0.5) * DAY)].name.zh}`, `Day ${day} of ${days} · ${sp.stages[stageOf({ sownAt: 0, mode }, (day - 0.5) * DAY)].name.en}`)}
        </p>
        <table className="mt-4 w-full text-left text-[11.5px] font-light tracking-[0.04em] text-ink-soft">
          <thead>
            <tr className="text-[10.5px] text-ink-faint">
              <th className="py-1.5 font-light">{t('阶段', 'Stage')}</th>
              <th className="py-1.5 font-light">{t('虚拟', 'Virtual')}</th>
              <th className="py-1.5 font-light">{t('自然', 'Natural')}</th>
              <th className="py-1.5 text-right font-light">{t('美术', 'Art')}</th>
            </tr>
          </thead>
          <tbody>
            {sp.stages.map((st, i) => {
              const v = stageDays('virtual', i)
              const n = stageDays('natural', i)
              return (
                <tr key={st.id} className="border-t border-ink/8">
                  <td className="py-2 text-ink">
                    {i + 1} {t(st.name)}
                  </td>
                  <td className="py-2">{t(range(v), rangeEn(v))}</td>
                  <td className="py-2">{t(range(n), rangeEn(n))}</td>
                  <td className={`py-2 text-right ${artFor(sp, i) ? 'text-ink' : 'text-umber'}`}>{artFor(sp, i) ? t('正式', 'Formal') : t('缺', 'Missing')}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Section>

      {/* 8 × 3 */}
      <Section title={t('24 种组合', '24 combinations')} className="mt-9 pb-[max(40px,5cqh)]">
        <div className="grid grid-cols-[auto_1fr_1fr_1fr] items-center gap-x-2 gap-y-2">
          <span />
          {POSTURES.map((p) => (
            <span key={p.id} className="text-center text-[10.5px] font-light tracking-[0.1em] text-ink-faint">
              {t(p.name, p.en)}
            </span>
          ))}
          {sp.stages.map((st, i) => (
            <Row3 key={st.id} i={i} label={`${i + 1} ${t(st.name)}`} active={i === stage ? posture : null} onPick={(p) => {
              pickStage(i)
              setPosture(p)
            }} daylight={d} />
          ))}
        </div>
        <p className="mt-4 text-[11px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint">
          {t('绿点：该阶段有姿态专属画作。01 至 08 的三态与按日关键帧均已接入 App。', 'Green: dedicated posture artwork is available. Three states and day-level keyframes for stages 01–08 are integrated throughout the App.')}
        </p>
      </Section>
    </PaperGround>
  )
}

function Row3({ i, label, active, onPick, daylight }: { i: number; label: string; active: PostureId | null; onPick: (p: PostureId) => void; daylight: ReturnType<typeof useLight> }) {
  const { t } = useT()
  return (
    <>
      <span className="max-w-[5.5em] text-[10.5px] font-light leading-snug tracking-[0.04em] text-ink-soft">{label}</span>
      {POSTURES.map((p) => {
        const art = artFor(sp, i, p.id)
        const dedicated = p.id === 'poised' || art?.cutout !== artFor(sp, i)?.cutout
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(p.id)}
            aria-label={`${label} · ${t(p.name, p.en)}`}
            className={`relative aspect-[3/4] overflow-hidden rounded-[3px] [container-type:size] ${active === p.id ? 'ring-1 ring-umber/70' : 'ring-1 ring-ink/8'}`}
          >
            {art ? (
              <PlantStage art={art} daylight={daylight} posture={p.id} arrive={false} mist={24} />
            ) : (
              <span className="absolute inset-0 grid place-items-center border border-dashed border-ink/15 bg-paper/70">
                <span className="text-[9.5px] font-light tracking-[0.1em] text-umber/80">{t('待补', 'pending')}</span>
              </span>
            )}
            <span className={`absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full ${art && dedicated ? 'bg-[#7d8a5e]' : art ? 'bg-ochre/70' : 'bg-umber/50'}`} />
          </button>
        )
      })}
    </>
  )
}
