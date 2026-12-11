'use client'

import { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { NATURAL_REFERENCE_DAYS, NATURAL_REFERENCE_GDD } from '@/src/botanical/core/growth'
import { evaluateCanonicalPlant } from '@/src/botanical/core/canonical-state'
import { mapHumanRhythmsToEnvironment } from '@/src/botanical/core/environment'
import WatercolorPlant2D from './WatercolorPlant2D'

const Plant3D = dynamic(() => import('./Plant3D'), { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-sm text-[#897b64]">正在准备植物场景…</div> })

const TevyBenchmark3D = dynamic(() => import('./TevyBenchmark3D'), { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-sm text-[#897b64]">正在加载 Tevy 模型…</div> })
const Grab3DBenchmark3D = dynamic(() => import('./Grab3DBenchmark3D'), { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-sm text-[#897b64]">正在加载四阶段模型…</div> })

const artStageReferences = [
  ['01', '萌芽', 'sunflower-01-germination.png'],
  ['02', '出土', 'sunflower-02-emergence.png'],
  ['03', '展叶', 'sunflower-03-leaves.png'],
  ['04', '伸茎', 'sunflower-04-stem.png'],
  ['05', '孕蕾', 'sunflower-05-bud.png'],
  ['06', '盛开', 'sunflower-06-blooming.png'],
  ['07', '结籽', 'sunflower-07-seed.png'],
  ['08', '成熟', 'sunflower-08-maturation.png'],
] as const

const postureArtReferences = [
  ['Flourishing', 'sunflower-06-flourishing.png'],
  ['Poised', 'sunflower-06-poised.png'],
  ['Resting', 'sunflower-06-resting.png'],
] as const

const stageNames = {
  germination: '萌芽',
  seedling: '幼苗',
  budding: '孕蕾',
  blooming: '盛开',
  fading: '结籽与成熟',
} as const

export default function GrowthLab() {
  const [day, setDay] = useState(0)
  const [thermalTimeGdd, setThermalTimeGdd] = useState<number | null>(null)
  const [seed, setSeed] = useState('petalya-sunflower-01')
  const [movement, setMovement] = useState(0.5)
  const [sleep, setSleep] = useState(0.5)
  const [heartRateTrend, setHeartRateTrend] = useState(0.5)
  const [renderer, setRenderer] = useState<'watercolor' | 'procedural' | 'tevy' | 'grab3d'>('watercolor')
  const [benchmarkStage, setBenchmarkStage] = useState(4)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const requestedDay = Number(params.get('day'))
    const requestedGdd = Number(params.get('gdd'))
    if (params.get('renderer') === 'watercolor') setRenderer('watercolor')
    if (params.get('renderer') === 'procedural') setRenderer('procedural')
    if (params.get('renderer') === 'tevy') setRenderer('tevy')
    if (params.get('renderer') === 'grab3d') setRenderer('grab3d')
    const requestedMovement = params.get('movement')
    const requestedSleep = params.get('sleep')
    const requestedHeartRateTrend = params.get('heartRateTrend')
    if (requestedMovement !== null && Number.isFinite(Number(requestedMovement))) setMovement(Math.max(0, Math.min(1, Number(requestedMovement))))
    if (requestedSleep !== null && Number.isFinite(Number(requestedSleep))) setSleep(Math.max(0, Math.min(1, Number(requestedSleep))))
    if (requestedHeartRateTrend !== null && Number.isFinite(Number(requestedHeartRateTrend))) setHeartRateTrend(Math.max(0, Math.min(1, Number(requestedHeartRateTrend))))
    const requestedStage = Number(params.get('stage'))
    if (Number.isFinite(requestedStage) && requestedStage >= 1 && requestedStage <= 4) setBenchmarkStage(Math.floor(requestedStage))
    if (Number.isFinite(requestedGdd) && window.location.search.includes('gdd=')) setThermalTimeGdd(Math.max(0, Math.min(NATURAL_REFERENCE_GDD, requestedGdd)))
    if (Number.isFinite(requestedDay) && window.location.search.includes('day=')) {
      setDay(Math.max(0, Math.min(NATURAL_REFERENCE_DAYS, Math.floor(requestedDay))))
    }
  }, [])
  const environment = useMemo(() => mapHumanRhythmsToEnvironment({ movement, sleep, heartRateTrend }), [movement, sleep, heartRateTrend])
  const canonicalState = useMemo(() => evaluateCanonicalPlant({ ageDays: day, seed, environment, ...(thermalTimeGdd === null ? {} : { thermalTimeGdd }) }), [day, seed, environment, thermalTimeGdd])
  const plant = canonicalState.growth
  const isPlantRenderer = renderer === 'watercolor' || renderer === 'procedural'
  return (
    <main className="min-h-screen bg-[#eee7d9] px-5 py-8 text-[#3a3428] md:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#b9aa91] pb-5">
          <div><p className="text-xs uppercase tracking-[.28em] text-[#82745e]">Petalya / Research</p><h1 className="mt-2 font-serif text-3xl">Growth Lab</h1><p className="mt-1 text-sm text-[#82745e]">向日葵物种器官生长实验 · Phase 0C</p></div>
          <div className="flex flex-wrap items-center gap-2"><a href="/dev/growth-lab/cutout" className="rounded-full border border-[#7d865f] px-3 py-1 text-xs text-[#68764f] hover:bg-[#e4eadb]">打开 Cut-out 动画实验 →</a><a href="/dev/growth-lab/rig-pose" className="rounded-full border border-[#7d865f] px-3 py-1 text-xs text-[#68764f] hover:bg-[#e4eadb]">打开 Rig 坐标实验 →</a><span className="rounded-full border border-[#b9aa91] px-3 py-1 text-xs text-[#82745e]">独立实验 · 不写入 Garden</span></div>
        </header>
        <section className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex min-h-[440px] items-center justify-center overflow-hidden rounded-[2rem] bg-[radial-gradient(ellipse_at_50%_45%,#f8f3e8_0%,#e4dac8_72%)] p-2 shadow-inner">
            <div className="h-[430px] w-full">{renderer === "watercolor" ? <WatercolorPlant2D state={canonicalState}/> : renderer === "procedural" ? <Plant3D state={canonicalState}/> : renderer === "tevy" ? <TevyBenchmark3D /> : <Grab3DBenchmark3D stage={benchmarkStage} />}</div>
          </div>
          <aside className="space-y-6 rounded-3xl border border-[#c8bba5] bg-[#f6f0e5] p-6">
            <div className="flex flex-wrap gap-2 rounded-xl bg-[#e9dfcf] p-1 text-xs"><button type="button" onClick={() => setRenderer("watercolor")} className={`flex-1 rounded-lg px-3 py-2 ${renderer === "watercolor" ? "bg-white text-[#3a3428] shadow-sm" : "text-[#897b64]"}`}>水彩 2D</button><button type="button" onClick={() => setRenderer("procedural")} className={`flex-1 rounded-lg px-3 py-2 ${renderer === "procedural" ? "bg-white text-[#3a3428] shadow-sm" : "text-[#897b64]"}`}>程序化生长</button><button type="button" onClick={() => setRenderer("tevy")} className={`flex-1 rounded-lg px-3 py-2 ${renderer === "tevy" ? "bg-white text-[#3a3428] shadow-sm" : "text-[#897b64]"}`}>Tevy 整株</button><button type="button" onClick={() => setRenderer("grab3d")} className={`flex-1 rounded-lg px-3 py-2 ${renderer === "grab3d" ? "bg-white text-[#3a3428] shadow-sm" : "text-[#897b64]"}`}>四阶段模型</button></div>
            <div><p className="text-xs tracking-widest text-[#897b64]">CURRENT STATE</p><p className="mt-2 text-2xl">{stageNames[plant.stage]}</p><p className="mt-1 text-sm text-[#897b64]">{thermalTimeGdd === null ? `播种后第 ${day} 天` : `积温换算参考日龄 ${plant.biologicalAgeDays.toFixed(1)} 天`} · 区域参考约 {NATURAL_REFERENCE_DAYS} 天</p></div>
            {renderer === "grab3d" && <label className="block text-sm">模型阶段<select value={benchmarkStage} onChange={(event) => setBenchmarkStage(Number(event.target.value))} className="mt-2 w-full rounded-xl border border-[#c8bba5] bg-white/70 px-3 py-2"><option value={1}>阶段 1 · 子叶</option><option value={2}>阶段 2 · 幼苗</option><option value={3}>阶段 3 · 花苞</option><option value={4}>阶段 4 · 盛开</option></select></label>}
            {isPlantRenderer && <label className="block text-sm">植物 Seed<input value={seed} onChange={(event) => setSeed(event.target.value)} className="mt-2 w-full rounded-xl border border-[#c8bba5] bg-white/70 px-3 py-2 outline-none focus:border-[#7d865f]" /></label>}
            {isPlantRenderer && <div className="space-y-4 rounded-xl border border-[#d8cdbb] p-3"><p className="text-xs tracking-widest text-[#897b64]">RHYTHM CUES · PRESENTATION ONLY</p><RhythmSlider label="运动节律 · 活力" value={movement} onChange={setMovement}/><RhythmSlider label="睡眠节律 · 照料节律" value={sleep} onChange={setSleep}/><RhythmSlider label="心率趋势 · 姿态节律" value={heartRateTrend} onChange={setHeartRateTrend}/><button type="button" onClick={() => { setMovement(0.5); setSleep(0.5); setHeartRateTrend(0.5) }} className="text-xs text-[#897b64] underline">恢复中性节律</button></div>}
            {isPlantRenderer && <div><div className="mb-2 flex justify-between text-sm"><label htmlFor="lab-day">时间轴</label><span>{day} d</span></div><input id="lab-day" type="range" min="0" max={NATURAL_REFERENCE_DAYS} value={day} onChange={(event) => { setThermalTimeGdd(null); setDay(Number(event.target.value)) }} className="w-full accent-[#7d865f]"/><div className="mt-1 flex justify-between text-xs text-[#978a74]"><span>播种</span><span>盛开</span><span>成熟</span></div></div>}
            {isPlantRenderer && <div className="space-y-3 border-t border-[#d8cdbb] pt-5 text-sm">
              <div className="rounded-xl border border-[#d8cdbb] p-3"><div className="mb-2 flex justify-between text-xs text-[#82745e]"><label htmlFor="lab-gdd">积温输入 · GDD</label><span className="font-mono">{Math.round(plant.thermalTimeGdd)}</span></div><input id="lab-gdd" type="range" min="0" max={NATURAL_REFERENCE_GDD} step="1" value={thermalTimeGdd ?? plant.thermalTimeGdd} onChange={(event) => setThermalTimeGdd(Number(event.target.value))} className="w-full accent-[#7d865f]"/><button type="button" onClick={() => setThermalTimeGdd(null)} className="mt-2 text-xs text-[#897b64] underline">恢复区域日历参考</button></div><Metric label="茎秆长度参数" value={plant.stemHeight.toFixed(2)}/><Metric label="叶片数量" value={String(plant.leafCount)}/><Metric label="叶片展开" value={plant.leafUnfold.toFixed(2)}/><Metric label="花苞发育" value={plant.budScale.toFixed(2)}/><Metric label="花朵开放" value={plant.flowerOpen.toFixed(2)}/><Metric label="积温 GDD" value={plant.thermalTimeGdd.toFixed(0)}/><Metric label="时间基准" value={plant.timeBasis === "gdd" ? "实际积温" : "区域日历参考"}/><Metric label="生长节奏" value={`${plant.response.pace.toFixed(2)}×`}/><Metric label="植物姿态" value={plant.posture}/><Metric label="参考开花阶段" value={`${plant.response.floweringDurationDays.toFixed(1)} d`}/><Metric label="花色偏移" value={`${plant.response.flowerHueShift.toFixed(1)}°`}/>
            </div>}
            <p className="break-all border-t border-[#d8cdbb] pt-4 text-[10px] leading-relaxed text-[#9a8b74]">{isPlantRenderer ? `CANONICAL STATE HASH · ${canonicalState.stateHash}` : renderer === "tevy" ? "TEVY v1 · CC0 · single merged mesh · _WIND attribute" : `GRAB3D · CC0 · four independent stage meshes · stage ${benchmarkStage}/4`}</p>
          </aside>
        </section>
        <section className="mt-10 border-t border-[#c8bba5] pt-6">
          <div className="mb-4"><h2 className="font-serif text-xl">现有向日葵 · 8 阶段美术参照</h2><p className="mt-1 text-xs text-[#897b64]">来自仓库 round-2-final 候选资产；用于轮廓、器官出现顺序和色彩比较，不是当前 3D 模型的贴图。</p></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {artStageReferences.map(([number, label, file]) => <figure key={number} className="overflow-hidden rounded-xl border border-[#d8cdbb] bg-[#f6f0e5] p-2">
              <div className="aspect-[3/4] overflow-hidden rounded-lg bg-[#e9e4da]"><img src={`/botanical/sunflower/art-reference/${file}`} alt={`向日葵阶段 ${number}：${label}`} className="h-full w-full object-contain" /></div>
              <figcaption className="mt-2 text-xs text-[#82745e]">阶段 {number} · {label}</figcaption>
            </figure>)}
          </div>
        </section>
        <section className="mt-8 border-t border-[#c8bba5] pt-6">
          <div className="mb-4"><h2 className="font-serif text-xl">现有向日葵 · 三种姿态参照</h2><p className="mt-1 text-xs text-[#897b64]">用来比较节律输入下的整株姿态，不把姿态误当成生命周期阶段。</p></div>
          <div className="grid grid-cols-3 gap-3">
            {postureArtReferences.map(([label, file]) => <figure key={label} className="overflow-hidden rounded-xl border border-[#d8cdbb] bg-[#f6f0e5] p-2">
              <div className="aspect-[3/4] overflow-hidden rounded-lg bg-[#e9e4da]"><img src={`/art/sunflower/living-states/${file}`} alt={`向日葵姿态：${label}`} className="h-full w-full object-contain" /></div>
              <figcaption className="mt-2 text-center text-xs text-[#82745e]">{label}</figcaption>
            </figure>)}
          </div>
        </section>
        <p className="mt-6 text-xs leading-6 text-[#897b64]">说明：Tevy 是单一合并网格的静态外观/风动基准；Grab3D 提供四个独立阶段的整株网格，可比较阶段轮廓但不是器官级连续生长模型。8 阶段美术图是既有视觉参照，不会被自动合成为程序化模型。当前 3D 几何仅用于诊断；水彩 2D 使用整株阶段姿态替换，尚未接入局部拆层与网格变形。当前使用北达科他地区日历参考（约 119 天），不是全球统一生育天数；人体节律只改变有限的外观活力与姿态，不改变自然发育时钟。</p>
      </div>
    </main>
  )
}

function RhythmSlider({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <label className="block text-xs text-[#82745e]"><span className="mb-1 flex justify-between"><span>{label}</span><span className="font-mono">{value.toFixed(2)}</span></span><input type="range" min="0" max="1" step="0.01" value={value} onChange={(event) => onChange(Number(event.target.value))} className="w-full accent-[#7d865f]"/></label>
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between"><span className="text-[#82745e]">{label}</span><span className="font-mono tabular-nums">{value}</span></div>
}
