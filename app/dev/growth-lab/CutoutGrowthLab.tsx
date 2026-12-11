'use client'

import { useMemo, useState } from 'react'
import { NATURAL_REFERENCE_DAYS, NATURAL_REFERENCE_GDD } from '@/src/botanical/core/growth'
import { evaluateCanonicalPlant } from '@/src/botanical/core/canonical-state'
import CutoutPlant2D from './CutoutPlant2D'

const presets = [
  { label: '出苗', day: 10 },
  { label: '展叶', day: 28 },
  { label: '孕蕾', day: 46 },
  { label: '开放', day: 71 },
  { label: '成熟', day: 119 },
]

const stageLabels: Record<string, string> = {
  germination: '萌芽 / 出苗前',
  seedling: '营养生长',
  budding: '花序发育',
  blooming: '开花',
  fading: '结籽与成熟',
}

export default function CutoutGrowthLab() {
  const [day, setDay] = useState(28)
  const [gdd, setGdd] = useState<number | null>(null)
  const [seed, setSeed] = useState('petalya-cutout-study')
  const [wind, setWind] = useState(0.35)
  const [lineReveal, setLineReveal] = useState(true)
  const [showRig, setShowRig] = useState(false)
  const state = useMemo(() => evaluateCanonicalPlant({
    seed,
    ageDays: day,
    ...(gdd === null ? {} : { thermalTimeGdd: gdd }),
  }), [seed, day, gdd])
  const age = state.growth.biologicalAgeDays

  return (
    <main className="min-h-screen bg-[#eee7d9] px-4 py-7 text-[#3a3428] md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#b9aa91] pb-5">
          <div>
            <p className="text-xs uppercase tracking-[.28em] text-[#82745e]">Petalya / Visual Prototype</p>
            <h1 className="mt-2 font-serif text-3xl">Cut-out Watercolor Lab</h1>
            <p className="mt-2 text-sm text-[#82745e]">分层剪纸 · 线稿显现 · 局部轻摆 · 自然生育时钟</p>
          </div>
          <div className="rounded-full border border-[#b9aa91] px-3 py-1 text-xs text-[#82745e]">独立实验页 · 不写入 Garden</div>
        </header>

        <section className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div className="overflow-hidden rounded-[28px] border border-[#c8bba5] bg-[#e5dac8] p-2 shadow-inner">
            <div className="mx-auto h-[min(76vh,760px)] min-h-[540px] max-w-[570px]">
              <CutoutPlant2D state={state} wind={wind} lineReveal={lineReveal} showRig={showRig} />
            </div>
          </div>

          <aside className="space-y-6 rounded-3xl border border-[#c8bba5] bg-[#f6f0e5] p-5">
            <div>
              <p className="text-xs tracking-[.2em] text-[#897b64]">CANONICAL STATE</p>
              <h2 className="mt-2 font-serif text-2xl">{stageLabels[state.growth.stage]}</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <Metric label="参考日龄" value={`${age.toFixed(1)} d`} />
                <Metric label="积温" value={`${Math.round(state.growth.thermalTimeGdd)} GDD`} />
                <Metric label="叶器官" value={String(state.organs.leaves.length)} />
                <Metric label="花头显现" value={state.organs.flower?.visibility.toFixed(2) ?? '0.00'} />
              </div>
            </div>

            <div className="space-y-3 border-t border-[#d8cdbb] pt-5">
              <div className="flex justify-between text-sm"><label htmlFor="cutout-day">自然日龄</label><span className="font-mono">{day} / {NATURAL_REFERENCE_DAYS} 天</span></div>
              <input id="cutout-day" type="range" min="0" max={NATURAL_REFERENCE_DAYS} value={day} onChange={event => { setDay(Number(event.target.value)); setGdd(null) }} className="w-full accent-[#7d865f]" />
              <div className="flex flex-wrap gap-2">
                {presets.map(preset => <button key={preset.day} type="button" onClick={() => { setDay(preset.day); setGdd(null) }} className="rounded-full border border-[#c8bba5] px-3 py-1.5 text-xs hover:bg-white">{preset.label} · {preset.day}d</button>)}
              </div>
            </div>

            <div className="space-y-2 border-t border-[#d8cdbb] pt-5">
              <div className="flex justify-between text-sm"><label htmlFor="cutout-gdd">累计 GDD</label><span className="font-mono">{Math.round(state.growth.thermalTimeGdd)}</span></div>
              <input id="cutout-gdd" type="range" min="0" max={NATURAL_REFERENCE_GDD} value={gdd ?? state.growth.thermalTimeGdd} onChange={event => setGdd(Number(event.target.value))} className="w-full accent-[#7d865f]" />
              <button type="button" onClick={() => setGdd(null)} className="text-xs text-[#897b64] underline">恢复区域日历参考</button>
            </div>

            <div className="space-y-3 border-t border-[#d8cdbb] pt-5">
              <label className="block text-sm">Seed<input value={seed} onChange={event => setSeed(event.target.value)} className="mt-2 w-full rounded-xl border border-[#c8bba5] bg-white/70 px-3 py-2 font-mono text-xs outline-none focus:border-[#7d865f]" /></label>
              <label className="block text-sm"><span className="flex justify-between"><span>叶片局部风动</span><span className="font-mono">{wind.toFixed(2)}</span></span><input type="range" min="0" max="1" step=".01" value={wind} onChange={event => setWind(Number(event.target.value))} className="mt-2 w-full accent-[#7d865f]" /></label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={lineReveal} onChange={event => setLineReveal(event.target.checked)} />线稿沿路径显现</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showRig} onChange={event => setShowRig(event.target.checked)} />显示器官锚点 / Pivot</label>
            </div>

            <div className="border-t border-[#d8cdbb] pt-4 text-xs leading-5 text-[#897b64]">
              <p>同一份 canonical state 驱动器官数量、位置、展开度与花头状态。SVG 只负责绘制，不计算植物生长。</p>
              <p className="mt-2 break-all font-mono text-[10px]">STATE · {state.stateHash}</p>
              <p className="mt-2">当前为矢量水彩质感验证稿，不是最终手绘原画；叶片摆动是低幅度演示，尚未替换成正式分层美术资产。</p>
              <p className="mt-2">器官图层：茎秆 1 · 子叶 {state.organs.cotyledons.length} · 真叶 {state.organs.leaves.length} · 花盘小花 {state.organs.discFlorets.length}。开启锚点显示可检查节点与花头 pivot。</p>
            </div>
          </aside>
        </section>

        <section className="mt-7 rounded-2xl border border-[#c8bba5] bg-[#f6f0e5] p-5">
          <h2 className="font-serif text-lg">本轮要验证的视觉机制</h2>
          <div className="mt-3 grid gap-3 text-sm md:grid-cols-3">
            <div><strong>Cut-out</strong><p className="mt-1 text-xs leading-5 text-[#897b64]">茎、叶、花头作为独立器官组，按 attachment 锚点组装。</p></div>
            <div><strong>Line reveal</strong><p className="mt-1 text-xs leading-5 text-[#897b64]">茎与叶脉通过路径长度显现；叶片填色随展开度补齐。</p></div>
            <div><strong>Local motion</strong><p className="mt-1 text-xs leading-5 text-[#897b64]">摆动只作用于叶片局部，不拉伸整株插画，不改变生物状态。</p></div>
          </div>
        </section>
      </div>
    </main>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-[#eee7d9] p-3"><p className="text-[11px] text-[#897b64]">{label}</p><p className="mt-1 font-mono text-base">{value}</p></div>
}
