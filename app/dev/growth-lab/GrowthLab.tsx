'use client'

import { useMemo, useState } from 'react'
import { evaluateGrowth, LAB_LIFECYCLE_DAYS } from '@/src/botanical/core/growth'

const stageNames = {
  germination: '萌芽',
  seedling: '幼苗',
  budding: '孕蕾',
  blooming: '盛开',
  fading: '结籽与成熟',
} as const

function PlantPreview({ day, seed }: { day: number; seed: string }) {
  const plant = evaluateGrowth({ ageDays: day, seed })
  const stemX = 180 + plant.variation.stemLean
  const stemTop = 300 - plant.stemHeight * 210
  const leafNodes = Array.from({ length: plant.leafCount }, (_, index) => {
    const side = index % 2 === 0 ? -1 : 1
    const y = 280 - index * 15
    const length = (22 + plant.leafUnfold * 34) * plant.variation.leafSpread
    return { side, y, length, angle: side * (24 + (index % 3) * 8) }
  })
  const petals = Array.from({ length: 16 }, (_, index) => index * 22.5)
  const flowerRadius = 7 + plant.flowerOpen * 30 * plant.variation.bloomScale
  return (
    <svg viewBox="0 0 360 360" role="img" aria-label={`向日葵实验预览，第 ${day} 天`} className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id="labStem" x1="0" x2="1"><stop stopColor="#536b3e"/><stop offset="1" stopColor="#82945b"/></linearGradient>
        <radialGradient id="labDisk"><stop stopColor="#5a351e"/><stop offset="1" stopColor="#9a632d"/></radialGradient>
      </defs>
      <ellipse cx="180" cy="318" rx="78" ry="12" fill="#75634a" opacity=".12"/>
      <path d={`M180 310 Q${stemX - 10} 210 ${stemX} ${stemTop}`} fill="none" stroke="url(#labStem)" strokeWidth="8" strokeLinecap="round"/>
      {leafNodes.map((leaf, index) => <g key={index} transform={`translate(${stemX} ${leaf.y}) rotate(${leaf.angle})`} opacity={0.25 + plant.leafUnfold * 0.75}>
        <path d={`M0 0 Q${leaf.length * .45} -${leaf.length * .55} ${leaf.length} 0 Q${leaf.length * .48} ${leaf.length * .38} 0 0`} fill="#718653" stroke="#536b3e" strokeWidth="1.4"/>
        <path d={`M0 0 L${leaf.length} 0`} stroke="#c4c99a" strokeWidth="1" opacity=".65"/>
      </g>)}
      {plant.budScale > 0.03 && <g transform={`translate(${stemX} ${stemTop})`}>
        {plant.flowerOpen > 0.08 ? <>
          {petals.map((angle) => <ellipse key={angle} cx="0" cy={-flowerRadius * .72} rx={flowerRadius * .22} ry={flowerRadius * .62} fill="#d9a43c" stroke="#b47b28" strokeWidth=".8" transform={`rotate(${angle}) scale(${plant.flowerOpen})`}/>) }
          <circle r={flowerRadius * .55} fill="url(#labDisk)"/>
          <circle r={flowerRadius * .4} fill="none" stroke="#c28b43" strokeDasharray="1 3" strokeWidth="3"/>
        </> : <>
          <path d="M-13 2 Q-17 -20 0 -25 Q17 -20 13 2 Q0 12 -13 2" fill="#718653" stroke="#4d6339" strokeWidth="2"/>
          <path d="M-9 -2 Q0 -20 9 -2" fill="none" stroke="#9da978" strokeWidth="2"/>
        </>}
      </g>}
      <path d="M95 320 Q180 309 265 320" fill="none" stroke="#b39a75" strokeWidth="2" opacity=".5"/>
    </svg>
  )
}

export default function GrowthLab() {
  const [day, setDay] = useState(0)
  const [seed, setSeed] = useState('petalya-sunflower-01')
  const plant = useMemo(() => evaluateGrowth({ ageDays: day, seed }), [day, seed])
  return (
    <main className="min-h-screen bg-[#eee7d9] px-5 py-8 text-[#3a3428] md:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#b9aa91] pb-5">
          <div><p className="text-xs uppercase tracking-[.28em] text-[#82745e]">Petalya / Research</p><h1 className="mt-2 font-serif text-3xl">Growth Lab</h1><p className="mt-1 text-sm text-[#82745e]">向日葵确定性生长实验 · Phase 0A</p></div>
          <span className="rounded-full border border-[#b9aa91] px-3 py-1 text-xs text-[#82745e]">独立实验 · 不写入 Garden</span>
        </header>
        <section className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex min-h-[440px] items-center justify-center rounded-[2rem] bg-[radial-gradient(ellipse_at_50%_45%,#f8f3e8_0%,#e4dac8_72%)] p-6 shadow-inner">
            <div className="h-[390px] w-full max-w-[390px]"><PlantPreview day={day} seed={seed}/></div>
          </div>
          <aside className="space-y-6 rounded-3xl border border-[#c8bba5] bg-[#f6f0e5] p-6">
            <div><p className="text-xs tracking-widest text-[#897b64]">CURRENT STATE</p><p className="mt-2 text-2xl">{stageNames[plant.stage]}</p><p className="mt-1 text-sm text-[#897b64]">第 {day} / {LAB_LIFECYCLE_DAYS} 天</p></div>
            <label className="block text-sm">植物 Seed<input value={seed} onChange={(event) => setSeed(event.target.value)} className="mt-2 w-full rounded-xl border border-[#c8bba5] bg-white/70 px-3 py-2 outline-none focus:border-[#7d865f]" /></label>
            <div><div className="mb-2 flex justify-between text-sm"><label htmlFor="lab-day">时间轴</label><span>{day} d</span></div><input id="lab-day" type="range" min="0" max={LAB_LIFECYCLE_DAYS} value={day} onChange={(event) => setDay(Number(event.target.value))} className="w-full accent-[#7d865f]"/><div className="mt-1 flex justify-between text-xs text-[#978a74]"><span>播种</span><span>盛开</span><span>成熟</span></div></div>
            <div className="space-y-3 border-t border-[#d8cdbb] pt-5 text-sm">
              <Metric label="茎秆长度参数" value={plant.stemHeight.toFixed(2)}/><Metric label="叶片数量" value={String(plant.leafCount)}/><Metric label="叶片展开" value={plant.leafUnfold.toFixed(2)}/><Metric label="花苞发育" value={plant.budScale.toFixed(2)}/><Metric label="花朵开放" value={plant.flowerOpen.toFixed(2)}/>
            </div>
            <p className="break-all border-t border-[#d8cdbb] pt-4 text-[10px] leading-relaxed text-[#9a8b74]">STATE HASH · {plant.stateHash}</p>
          </aside>
        </section>
        <p className="mt-6 text-xs leading-6 text-[#897b64]">说明：当前画面是验证状态参数与时间轴的轻量 SVG 占位预览，不是最终植物模型，也不代表已完成 Three.js / 器官级几何。80 天仅为实验配置，不改变 Garden 现行产品周期。</p>
      </div>
    </main>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between"><span className="text-[#82745e]">{label}</span><span className="font-mono tabular-nums">{value}</span></div>
}
