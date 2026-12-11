'use client'

import { useMemo, useState } from 'react'
import { NATURAL_REFERENCE_GDD } from '@/src/botanical/core/growth'
import { evaluateCanonicalPlant } from '@/src/botanical/core/canonical-state'
import { evaluatePlantRigPose } from '@/src/botanical/core/rig-pose'
import type { PlantPosture } from '@/lib/product-contract'

const postures: PlantPosture[] = ['flourishing', 'poised', 'resting']
const postureLabels: Record<PlantPosture, string> = {
  flourishing: '繁茂 · Flourishing',
  poised: '平衡 · Poised',
  resting: '休憩 · Resting',
}
const stageLabels: Record<string, string> = {
  germination: '萌芽',
  seedling: '幼苗 / 营养生长',
  budding: '花序发育',
  blooming: '开花',
  fading: '结籽与成熟',
}

export default function RigPoseLab() {
  const [gdd, setGdd] = useState(1048)
  const [posture, setPosture] = useState<PlantPosture>('poised')
  const [seed, setSeed] = useState('petalya-figmake-reference-v1')
  const [showAnchors, setShowAnchors] = useState(true)
  const [showIds, setShowIds] = useState(false)
  const state = useMemo(() => evaluateCanonicalPlant({ seed, ageDays: 0, thermalTimeGdd: gdd }), [seed, gdd])
  const pose = useMemo(() => evaluatePlantRigPose(state, posture), [state, posture])
  const leaves = pose.organs.filter(organ => organ.organType === 'leaf')
  const stemSegments = pose.organs.filter(organ => organ.organType === 'stem-segment')
  const rays = pose.organs.filter(organ => organ.organType === 'ray-floret')
  const discs = pose.organs.filter(organ => organ.organType === 'disc-floret')

  return (
    <main className="min-h-screen bg-[#eee7d9] px-4 py-7 text-[#3a3428] md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#b9aa91] pb-5">
          <div>
            <p className="text-xs uppercase tracking-[.28em] text-[#82745e]">Petalya / Engine Diagnostics</p>
            <h1 className="mt-2 font-serif text-3xl">Sunflower Rig Pose Lab</h1>
            <p className="mt-2 text-sm text-[#82745e]">器官空间坐标 · 茎节关节 · 三态姿态 · Figmake 对照</p>
          </div>
          <a href="/dev/growth-lab" className="rounded-full border border-[#b9aa91] px-3 py-1.5 text-xs text-[#82745e] hover:bg-white">返回 Growth Lab</a>
        </header>

        <section className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div className="overflow-hidden rounded-[28px] border border-[#c8bba5] bg-[#f6f0e5] p-3 shadow-inner">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-[#897b64]">
              <span>1024 × 1024 · plant-local Y-up → canvas Y-down</span>
              <span className="font-mono">420 px / unit</span>
            </div>
            <svg viewBox="0 0 1024 1024" role="img" aria-label="向日葵器官 rig 坐标诊断图" className="h-auto max-h-[78vh] w-full rounded-2xl bg-[#eee7d9]">
              <defs>
                <pattern id="rig-grid" width="64" height="64" patternUnits="userSpaceOnUse">
                  <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#cfc4b1" strokeWidth="1" opacity=".55"/>
                </pattern>
              </defs>
              <rect width="1024" height="1024" fill="url(#rig-grid)"/>
              <line x1="0" y1="900" x2="1024" y2="900" stroke="#a99b82" strokeDasharray="8 8"/>
              <line x1="512" y1="0" x2="512" y2="1024" stroke="#d4c8b6" strokeDasharray="5 9"/>
              {pose.organs.filter(organ => organ.organType === 'root').map(organ => {
                const length = organ.scale.y * 420
                const x2 = organ.canvasPosition.x + Math.cos(organ.canvasRotation) * length
                const y2 = organ.canvasPosition.y + Math.sin(organ.canvasRotation) * length
                return <line key={organ.organId} x1={organ.canvasPosition.x} y1={organ.canvasPosition.y} x2={x2} y2={y2} stroke="#8a7557" strokeWidth={Math.max(1, organ.scale.x * 840)} opacity={organ.opacity}/>
              })}
              {stemSegments.map(organ => organ.endCanvasPosition && <line key={organ.organId} x1={organ.canvasPosition.x} y1={organ.canvasPosition.y} x2={organ.endCanvasPosition.x} y2={organ.endCanvasPosition.y} stroke="#68764f" strokeWidth={Math.max(2, organ.channels.stemRadius * 840)} strokeLinecap="round"/>)}
              {pose.organs.filter(organ => organ.organType === 'cotyledon' || organ.organType === 'leaf').map(organ => {
                const angle = organ.canvasRotation
                const project = (point: { x: number; y: number }) => {
                  const localX = point.x + (organ.geometry?.petioleLength ?? 0)
                  const rotatedX = Math.cos(angle) * localX - Math.sin(angle) * point.y
                  const rotatedY = Math.sin(angle) * localX + Math.cos(angle) * point.y
                  return { x: organ.canvasPosition.x + rotatedX * 420, y: organ.canvasPosition.y - rotatedY * 420 }
                }
                const geometry = organ.geometry
                const contour = geometry
                  ? [...geometry.leftContour.map(project), ...[...geometry.rightContour].reverse().map(project)]
                  : []
                const outline = contour.length
                  ? `M ${contour.map(point => `${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' L ')} Z`
                  : ''
                const centerline = geometry?.centerline.map(project) ?? []
                const midrib = centerline.length
                  ? `M ${centerline.map(point => `${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' L ')}`
                  : ''
                const petioleEnd = project({ x: 0, y: 0 })
                const petioleStart = project({ x: -(geometry?.petioleLength ?? 0), y: 0 })
                return <g key={organ.organId} opacity={organ.opacity}>
                  {geometry ? <>
                    <path d={`M ${petioleStart.x} ${petioleStart.y} L ${petioleEnd.x} ${petioleEnd.y}`} stroke="#68764f" strokeWidth="5" strokeLinecap="round"/>
                    <path d={outline} fill="#91a078" fillOpacity=".88" stroke="#526b49" strokeWidth="2" strokeLinejoin="round"/>
                    <path d={midrib} fill="none" stroke="#d6d3a9" strokeWidth="2" strokeLinecap="round"/>
                  </> : <circle cx={organ.canvasPosition.x} cy={organ.canvasPosition.y} r="4" fill="#91a078"/>}
                  {showIds && <text x={organ.canvasPosition.x + 5} y={organ.canvasPosition.y - 7} fontSize="13" fill="#3a3428">{organ.organId}</text>}
                </g>
              })}
              {pose.organs.filter(organ => organ.organType === 'flower-head').map(organ => {
                const radius = Math.max(7, organ.scale.x * 105)
                const centerX = organ.canvasPosition.x
                const centerY = organ.canvasPosition.y - radius * .72
                return <g key={organ.organId} opacity={organ.opacity}>
                  <circle cx={centerX} cy={centerY} r={radius} fill="#d6a844" stroke="#9b7134" strokeWidth="4"/>
                  <circle cx={centerX} cy={centerY} r={radius * .58} fill="#654b2c"/>
                  {showIds && <text x={centerX + radius + 8} y={centerY} fontSize="13" fill="#3a3428">flower.head</text>}
                </g>
              })}
              {rays.map(organ => <circle key={organ.organId} cx={organ.canvasPosition.x} cy={organ.canvasPosition.y} r={Math.max(2, organ.scale.x * 5)} fill="#d8ad50" opacity={organ.opacity}/>)}
              {discs.map(organ => <circle key={organ.organId} cx={organ.canvasPosition.x} cy={organ.canvasPosition.y} r={Math.max(1, organ.scale.x * 3)} fill="#6d512f" opacity={organ.opacity}/>)}
              {showAnchors && pose.anchors.map(anchor => <g key={anchor.anchorId}>
                <circle cx={anchor.canvasPosition.x} cy={anchor.canvasPosition.y} r={anchor.anchorId.includes('leaf.') ? 5 : 7} fill="#f6f0e5" stroke="#a54d3f" strokeWidth="2"/>
                {showIds && <text x={anchor.canvasPosition.x + 8} y={anchor.canvasPosition.y - 8} fontSize="12" fill="#8c4136">{anchor.anchorId}</text>}
              </g>)}
              <text x="24" y="36" fontSize="18" fill="#897b64">GDD {Math.round(gdd)} · {posture}</text>
              <text x="24" y="1000" fontSize="14" fill="#897b64">Origin (512, 900) · Y-up rig coordinates projected to Y-down canvas</text>
            </svg>
            <div className="mt-3 flex flex-wrap gap-4 px-2 text-xs text-[#897b64]">
              <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[#68764f]"/>茎 / 叶</span>
              <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full border border-[#a54d3f] bg-white"/>连接锚点</span>
              <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[#d6a844]"/>花头 / 舌状花</span>
              <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[#654b2c]"/>管状花</span>
            </div>
          </div>

          <aside className="space-y-5 rounded-3xl border border-[#c8bba5] bg-[#f6f0e5] p-5">
            <div>
              <p className="text-xs tracking-[.2em] text-[#897b64]">CANONICAL BIOLOGY</p>
              <h2 className="mt-2 font-serif text-2xl">{stageLabels[state.growth.stage]}</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <Metric label="参考日龄" value={`${state.growth.biologicalAgeDays.toFixed(1)} d`}/>
                <Metric label="GDD" value={String(Math.round(gdd))}/>
                <Metric label="稳定叶 ID" value={String(leaves.length)}/>
                <Metric label="Rig 器官数" value={String(pose.organs.length)}/>
              </div>
            </div>
            <div className="space-y-2 border-t border-[#d8cdbb] pt-4">
              <div className="flex justify-between text-sm"><label htmlFor="rig-gdd">累计 GDD</label><span className="font-mono">{Math.round(gdd)}</span></div>
              <input id="rig-gdd" type="range" min="0" max={NATURAL_REFERENCE_GDD} step="1" value={gdd} onChange={event => setGdd(Number(event.target.value))} className="w-full accent-[#7d865f]"/>
              <div className="flex justify-between text-[10px] text-[#897b64]"><span>播种</span><span>开花</span><span>成熟</span></div>
            </div>
            <div className="space-y-2 border-t border-[#d8cdbb] pt-4">
              <p className="text-sm">三态姿态</p>
              {postures.map(value => <button key={value} type="button" onClick={() => setPosture(value)} className={`w-full rounded-xl border px-3 py-2 text-left text-xs ${posture === value ? 'border-[#7d865f] bg-[#e6eadc] text-[#52613d]' : 'border-[#d8cdbb] hover:bg-white'}`}>{postureLabels[value]}</button>)}
            </div>
            <label className="block border-t border-[#d8cdbb] pt-4 text-sm">Seed<input value={seed} onChange={event => setSeed(event.target.value)} className="mt-2 w-full rounded-xl border border-[#c8bba5] bg-white/70 px-3 py-2 font-mono text-xs outline-none focus:border-[#7d865f]"/></label>
            <div className="space-y-2 border-t border-[#d8cdbb] pt-4 text-xs">
              <label className="flex items-center gap-2"><input type="checkbox" checked={showAnchors} onChange={event => setShowAnchors(event.target.checked)}/>显示所有连接锚点</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={showIds} onChange={event => setShowIds(event.target.checked)}/>显示器官 ID</label>
            </div>
            <div className="border-t border-[#d8cdbb] pt-4 text-[11px] leading-5 text-[#897b64]">
              <p>坐标哈希：<span className="font-mono">{pose.poseHash}</span></p>
              <p className="mt-2">此页只展示引擎坐标和简化几何标记，不是最终水彩渲染。Figmake 的像素 Pivot 仍以实际切图 manifest 为准。</p>
              <p className="mt-2">参考 GDD 为北达科他地区数据（44°F / 6.7°C 基温），不代表所有品种和地区。</p>
            </div>
          </aside>
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border border-[#c8bba5] bg-[#f6f0e5]">
          <div className="border-b border-[#d8cdbb] px-4 py-3"><h2 className="font-serif text-lg">叶片连接坐标表</h2><p className="mt-1 text-xs text-[#897b64]">所有坐标为 1024 × 1024 参考画布像素；锚点与父节点分开列出。</p></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-[#eee7d9] text-[#897b64]"><tr><th className="px-4 py-3">Organ ID</th><th className="px-3 py-3">Parent Node</th><th className="px-3 py-3">Canvas X</th><th className="px-3 py-3">Canvas Y</th><th className="px-3 py-3">Rotation</th><th className="px-3 py-3">Droop</th><th className="px-3 py-3">Depth</th></tr></thead>
              <tbody>{leaves.map(leaf => <tr key={leaf.organId} className="border-t border-[#e5dccd]"><td className="px-4 py-2 font-mono">{leaf.organId}</td><td className="px-3 py-2 font-mono">{leaf.parentNodeId}</td><td className="px-3 py-2 font-mono">{leaf.canvasPosition.x.toFixed(2)}</td><td className="px-3 py-2 font-mono">{leaf.canvasPosition.y.toFixed(2)}</td><td className="px-3 py-2 font-mono">{leaf.canvasRotation.toFixed(3)}</td><td className="px-3 py-2 font-mono">{leaf.channels.droop.toFixed(3)}</td><td className="px-3 py-2 font-mono">{leaf.depth.toFixed(3)}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-[#eee7d9] p-3"><p className="text-[11px] text-[#897b64]">{label}</p><p className="mt-1 font-mono text-base">{value}</p></div>
}
