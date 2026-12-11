'use client'

import { useEffect, useMemo, useState } from 'react'
import { evaluateGrowth } from '@/src/botanical/core/growth'
import { describePlantOrgans, type PlantOrganModel } from '@/src/botanical/core/organs'
import { mapHumanRhythmsToEnvironment } from '@/src/botanical/core/environment'

const MAX_DAY = 80
const GROUND = 620
const BASE_X = 240
const PX = 235

const STAGE_NAMES = ['萌芽', '出土', '真叶', '茎秆', '花苞', '盛放', '结实', '成熟']
const POSTURE_NAMES: Record<string, string> = { flourishing: '生机', poised: '舒展', resting: '静养' }
const RHYTHMS = {
  neutral: { movement: 0.5, sleep: 0.5, heartRateTrend: 0.5 },
  low: { movement: 0.15, sleep: 0.15, heartRateTrend: 0.15 },
  high: { movement: 0.85, sleep: 0.85, heartRateTrend: 0.85 },
} as const

const INK = '#3a2c20'
const INK_SOFT = '#6f5b49'
const PAPER = '#f3e9d8'

function visualStage(bioAge: number): number {
  if (bioAge < 7) return 0
  if (bioAge < 13) return 1
  if (bioAge < 26) return 2
  if (bioAge < 41) return 3
  if (bioAge < 56) return 4
  if (bioAge < 70) return 5
  if (bioAge < 78) return 6
  return 7
}

const GOLDEN = 137.508

/** A broad, serrated sunflower leaf outline (right side), from petiole (0,0) to tip (L,0). */
function leafOutline(L: number, w: number): string {
  const teeth = 12
  let d = 'M 0 0'
  for (let i = 0; i <= teeth; i++) {
    const t = i / teeth
    const x = L * Math.pow(t, 0.72)
    const y = -w * Math.sin(Math.PI * t) - (i % 2 === 0 ? 0 : w * 0.06)
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`
  }
  for (let i = teeth; i >= 0; i--) {
    const t = i / teeth
    const x = L * Math.pow(t, 0.72)
    const y = w * Math.sin(Math.PI * t) * 0.6 + (i % 2 === 0 ? 0 : w * 0.05)
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return d + ' Z'
}

function leafVeins(L: number, w: number): string[] {
  const veins: string[] = []
  for (let i = 1; i <= 4; i++) {
    const t = i / 5
    const x = L * Math.pow(t, 0.72)
    const y = -w * Math.sin(Math.PI * t)
    veins.push(`M 0 0 Q ${x * 0.5} ${y} ${x} ${y}`)
  }
  return veins
}

export default function RigDemo() {
  const [day, setDay] = useState(55)
  const [seed, setSeed] = useState('sunflower-a')
  const [rhythm, setRhythm] = useState<'neutral' | 'low' | 'high'>('neutral')
  const [playing, setPlaying] = useState(false)
  const [layers, setLayers] = useState({ roots: true, stem: true, leaves: true, flower: true })

  // CI and deep links can request an exact biological day for visual review.
  useEffect(() => {
    const requestedDay = Number(new URLSearchParams(window.location.search).get('day'))
    if (window.location.search.includes('day=') && Number.isFinite(requestedDay)) {
      setDay(Math.max(0, Math.min(MAX_DAY, Math.floor(requestedDay))))
    }
  }, [])

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setDay((d) => (d >= MAX_DAY ? 0 : d + 1)), 500)
    return () => window.clearInterval(id)
  }, [playing])

  const environment = useMemo(() => mapHumanRhythmsToEnvironment(RHYTHMS[rhythm]), [rhythm])
  const growth = useMemo(() => evaluateGrowth({ seed, ageDays: day, environment }), [seed, day, environment])
  const organs = useMemo(() => describePlantOrgans(growth), [growth])
  const stage = visualStage(growth.biologicalAgeDays)

  const stem = organs.stem
  const stemPx = (stem?.height ?? 0) * PX
  const leanRad = ((stem?.lean ?? 0) * Math.PI) / 180
  const pt = (ratio: number) => {
    const h = stemPx * ratio
    return { x: BASE_X + Math.tan(leanRad) * h + Math.sin(ratio * Math.PI) * 4, y: GROUND - h }
  }
  const top = pt(1)
  const flower = organs.flower
  const headDroop = (flower?.headDroop ?? 0) * 20

  // flower geometry (sketch, ink on paper)
  const discR = flower ? 16 + 40 * (0.35 * flower.budScale + 0.65 * flower.openness) * flower.scale : 0
  const openness = flower?.openness ?? 0
  const budScale = flower?.budScale ?? 0
  const rayN = flower ? flower.rayFloretCount : 0
  const discN = flower ? Math.min(flower.discFloretCount, 260) : 0

  // Fermat phyllotaxy dots for the disc
  const discDots = useMemo(() => {
    const dots: { x: number; y: number; r: number }[] = []
    if (!flower || discR <= 0) return dots
    const c = discR / Math.sqrt(discN + 8)
    for (let n = 1; n <= discN; n++) {
      const r = c * Math.sqrt(n)
      if (r > discR * 0.96) break
      const theta = (n * GOLDEN * Math.PI) / 180
      dots.push({ x: r * Math.cos(theta), y: r * Math.sin(theta), r: 0.6 + 0.7 * (1 - n / discN) })
    }
    return dots
  }, [flower, discR, discN])

  const toggle = (k: keyof typeof layers) => setLayers((l) => ({ ...l, [k]: !l[k] }))
  const chip = (on: boolean) => ({
    padding: '6px 11px',
    borderRadius: 9,
    border: `1px solid ${on ? '#7d865f' : '#c8bba5'}`,
    background: on ? '#e9dfcf' : 'transparent',
    fontSize: 12,
    cursor: 'pointer',
    color: '#3a3428',
  })

  return (
    <main style={{ minHeight: '100vh', background: '#eee7d9', color: '#3a3428', fontFamily: '"Noto Serif SC","Songti SC",serif', padding: '26px 20px 48px' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <header style={{ borderBottom: '1px solid #b9aa91', paddingBottom: 14 }}>
          <p style={{ margin: 0, fontSize: 11, letterSpacing: '.28em', color: '#82745e' }}>PETALYA / LAYERED RIG · 素描版</p>
          <h1 style={{ margin: '8px 0 4px', fontWeight: 400, fontSize: 30 }}>向日葵素描骨架 · 8 阶段</h1>
          <p style={{ margin: 0, fontSize: 13, color: '#82745e' }}>先画出像向日葵的线稿，分层可动；上色留到结构对之后再交给 Figma。</p>
        </header>

        <section style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', margin: '18px 0', padding: '12px 16px', background: '#f6f0e5', border: '1px solid #c8bba5', borderRadius: 14 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 280px', fontSize: 13 }}>
            第 <strong style={{ minWidth: 22, textAlign: 'right' }}>{day}</strong> / {MAX_DAY} 天
            <input type="range" min={0} max={MAX_DAY} value={day} onChange={(e) => setDay(Number(e.target.value))} style={{ flex: 1, accentColor: '#7d865f' }} />
          </label>
          <button type="button" onClick={() => setPlaying((v) => !v)} style={{ padding: '6px 12px', borderRadius: 9, border: '1px solid #8d7f66', background: playing ? '#7d865f' : 'transparent', color: playing ? '#fff' : '#3a3428', fontSize: 12.5, cursor: 'pointer' }}>
            {playing ? '暂停' : '逐日播放'}
          </button>
          <input value={seed} onChange={(e) => setSeed(e.target.value)} aria-label="seed" style={{ width: 140, padding: '6px 9px', borderRadius: 9, border: '1px solid #c8bba5', background: '#fffdf8', fontSize: 12.5 }} />
          <div style={{ display: 'flex', gap: 5 }}>
            {(['neutral', 'low', 'high'] as const).map((k) => (
              <button key={k} type="button" onClick={() => setRhythm(k)} style={{ ...chip(rhythm === k), padding: '6px 10px' }}>
                {k === 'neutral' ? '中性' : k === 'low' ? '低节奏' : '高节奏'}
              </button>
            ))}
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.25fr) minmax(0,1fr)', gap: 16 }}>
          <div style={{ background: '#f6f0e5', border: '1px solid #c8bba5', borderRadius: 14, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
              <p style={{ margin: 0, fontSize: 11, letterSpacing: '.2em', color: '#82745e' }}>LAYERED SKETCH · 第 {day} 天</p>
              <p style={{ margin: 0, fontSize: 12, color: '#6f5b49' }}>{STAGE_NAMES[stage]} · {POSTURE_NAMES[growth.posture]}</p>
            </div>

            <svg viewBox="0 0 480 720" style={{ width: '100%', display: 'block', background: PAPER, borderRadius: 10 }} role="img" aria-label="sunflower ink sketch rig">
              <line x1="24" y1={GROUND} x2="456" y2={GROUND} stroke="#c2b39a" strokeDasharray="3 6" strokeWidth="1" />

              {layers.roots && organs.roots && (
                <g stroke={INK_SOFT} fill="none" strokeLinecap="round" opacity={organs.roots.taproot.visibility * 0.9}>
                  <path d={`M ${BASE_X} ${GROUND} C ${BASE_X - 4} ${GROUND + 36}, ${BASE_X + 4} ${GROUND + 70}, ${BASE_X - 2} ${GROUND + organs.roots.taproot.length * 165}`} strokeWidth={1.6} />
                  {organs.roots.laterals.map((root) => {
                    const t = 0.25 + (root.id / 9) * 0.55
                    const y = GROUND + organs.roots!.taproot.length * 165 * t
                    const len = root.length * 150
                    const dx = Math.cos(root.angle) * len
                    const dy = Math.abs(Math.sin(root.angle)) * len * 0.5 + 10
                    return <path key={root.id} d={`M ${BASE_X} ${y} Q ${BASE_X + dx * 0.5} ${y + dy * 0.4}, ${BASE_X + dx} ${y + dy}`} strokeWidth={1} opacity={root.visibility} />
                  })}
                </g>
              )}

              {layers.stem && stem && (
                <g>
                  <path d={`M ${BASE_X} ${GROUND} Q ${(BASE_X + top.x) / 2} ${(GROUND + top.y) / 2} ${top.x} ${top.y}`} stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" />
                  <path d={`M ${BASE_X + 3} ${GROUND} Q ${(BASE_X + top.x) / 2 + 3} ${(GROUND + top.y) / 2} ${top.x + 2.4} ${top.y}`} stroke={INK_SOFT} strokeWidth={0.8} fill="none" opacity={0.5} />
                  {stem.nodeHeights.map((h, i) => {
                    const r = h / Math.max(stem.height, 0.001)
                    const p = pt(r)
                    return <circle key={i} cx={p.x} cy={p.y} r={2} fill="none" stroke={INK_SOFT} strokeWidth={0.9} opacity={stem.nodeVisibility[i] ?? 0} />
                  })}
                </g>
              )}

              {layers.leaves &&
                organs.cotyledons.map((c) => {
                  const p = pt(0.04)
                  return (
                    <ellipse key={c.id} cx={p.x + (c.id === 0 ? -12 : 12)} cy={p.y} rx={c.length * PX * 0.5} ry={c.length * PX * 0.2} fill="none" stroke={INK_SOFT} strokeWidth={1} opacity={c.visibility} transform={`rotate(${c.id === 0 ? -20 : 20} ${p.x + (c.id === 0 ? -12 : 12)} ${p.y})`} />
                  )
                })}

              {layers.leaves &&
                organs.leaves.map((leaf) => {
                  const p = pt(leaf.heightRatio)
                  const L = Math.max(6, leaf.length * PX * 0.92 * (0.4 + 0.6 * leaf.unfold))
                  const w = Math.max(4, L * leaf.widthRatio * leaf.widthScale * 0.42)
                  const side = Math.sin(leaf.angle) >= 0 ? 1 : -1
                  return (
                    <g key={leaf.id} transform={`translate(${p.x},${p.y}) scale(${side},1) rotate(${leaf.droop * 48 + leaf.rotationOffset})`} opacity={leaf.visibility}>
                      <path d={leafOutline(L, w * (1 + leaf.bladeCurvature * 0.08))} fill="none" stroke={INK_SOFT} strokeWidth={1.1} strokeLinejoin="round" />
                      {leafVeins(L, w).map((v, i) => (
                        <path key={i} d={v} fill="none" stroke={INK_SOFT} strokeWidth={0.5} opacity={0.6} />
                      ))}
                    </g>
                  )
                })}

              {layers.flower && flower && (
                <g transform={`translate(${top.x},${top.y}) rotate(${headDroop})`} opacity={flower.visibility}>
                  {/* phyllaries (bracts) at the base of the capitulum */}
                  {Array.from({ length: 18 }).map((_, i) => {
                    const a = ((i * 360) / 18) * (Math.PI / 180)
                    const r0 = discR * 0.9
                    const l = discR * 0.5 * (0.5 + budScale * 0.8)
                    const x1 = Math.cos(a) * r0
                    const y1 = Math.sin(a) * r0
                    const x2 = Math.cos(a) * (r0 + l) + Math.sin(a) * l * 0.35
                    const y2 = Math.sin(a) * (r0 + l) - Math.cos(a) * l * 0.35
                    return <path key={i} d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={INK_SOFT} strokeWidth={1} fill="none" opacity={0.7} />
                  })}

                  {/* ray florets (petals) */}
                  {openness >= 0.08 && (
                    <g fill="none" stroke={INK} strokeWidth={0.9}>
                      {flower.rayFlorets.map((floret) => {
                        const a = (floret.angle * 180) / Math.PI
                        const rad = floret.angle
                        const r0 = discR * (0.78 + (1 - floret.lengthScale) * 0.12)
                        const pLen = discR * (0.5 + 0.95 * floret.openness) * floret.lengthScale
                        const pw = discR * 0.16 * floret.widthScale
                        const bend = floret.curvature
                        const petal = `M ${-pw / 2} 0 C ${-pw * (0.5 + bend)} ${-pLen * 0.38}, ${-pw * bend} ${-pLen * 0.82}, 0 ${-pLen} C ${pw * bend} ${-pLen * 0.82}, ${pw * (0.5 + bend)} ${-pLen * 0.38}, ${pw / 2} 0 Z`
                        return (
                          <g key={floret.id} transform={`translate(${Math.cos(rad) * r0},${Math.sin(rad) * r0}) rotate(${a})`} opacity={floret.visibility}>
                            <path d={petal} stroke={INK} strokeWidth={0.8} fill="none" />
                          </g>
                        )
                      })}
                    </g>
                  )}

                  {/* disc */}
                  {openness >= 0.1 && (
                    <g>
                      <circle r={discR} fill="none" stroke={INK} strokeWidth={1} />
                      {discDots.map((d, i) => (
                        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={INK} opacity={0.35} />
                      ))}
                    </g>
                  )}
                  {openness < 0.1 && (
                    <ellipse rx={discR * 0.7} ry={discR * 0.9} fill="none" stroke={INK} strokeWidth={1.2} />
                  )}
                </g>
              )}
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ background: '#f6f0e5', border: '1px solid #c8bba5', borderRadius: 14, padding: 14 }}>
              <p style={{ margin: '0 0 10px', fontSize: 11, letterSpacing: '.2em', color: '#82745e' }}>LAYERS · 图层开关</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(
                  [
                    ['roots', '根系'],
                    ['stem', '茎'],
                    ['leaves', '叶 / 子叶'],
                    ['flower', '花 / 苞片 / 花盘'],
                  ] as const
                ).map(([k, label]) => (
                  <button key={k} type="button" onClick={() => toggle(k)} style={chip(layers[k])}>
                    {label} {layers[k] ? '●' : '○'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ background: '#f6f0e5', border: '1px solid #c8bba5', borderRadius: 14, padding: 14, fontSize: 12, lineHeight: 1.9, color: '#6f5b49', fontVariantNumeric: 'tabular-nums' }}>
              <div><strong>阶段</strong>：{STAGE_NAMES[stage]}（{stage + 1}/8）</div>
              <div><strong>姿态</strong>：{POSTURE_NAMES[growth.posture]} · 步伐 {growth.response.pace.toFixed(3)}</div>
              <div><strong>茎节</strong>：{stem?.internodes.length ?? 0} · <strong>叶</strong>：{organs.leaves.length} · <strong>侧根</strong>：{organs.roots ? organs.roots.laterals.length : 0}</div>
              <div><strong>花盘开合</strong>：{growth.flowerOpen.toFixed(2)} · <strong>充实</strong>：{(flower?.seedFill ?? 0).toFixed(2)} · <strong>舌状花</strong>：{rayN}</div>
            </div>

            <div style={{ background: '#f6f0e5', border: '1px solid #c8bba5', borderRadius: 14, padding: 14 }}>
              <p style={{ margin: '0 0 8px', fontSize: 11, letterSpacing: '.2em', color: '#82745e' }}>8 STAGES · 阶段刻度</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 4 }}>
                {STAGE_NAMES.map((n, i) => (
                  <div key={i} style={{ textAlign: 'center', padding: '6px 0', borderRadius: 8, background: i === stage ? '#e9dfcf' : 'transparent', border: `1px solid ${i === stage ? '#7d865f' : 'transparent'}`, fontSize: 11, color: i === stage ? '#3a3428' : '#82745e' }}>
                    {n}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 6, height: 4, borderRadius: 2, background: '#e3d6c0', overflow: 'hidden' }}>
                <div style={{ width: `${(growth.biologicalAgeDays / MAX_DAY) * 100}%`, height: '100%', background: '#7d865f' }} />
              </div>
            </div>
          </div>
        </section>

        <p style={{ marginTop: 14, fontSize: 12, lineHeight: 1.9, color: '#82745e' }}>
          这是线稿版：锯齿叶 + 羽状叶脉、18 片总苞、42 枚舌状花、花盘用黄金角点阵表达管状花。形状先对齐向日葵，上色交给 Figma。若线稿本身还不对，也请指出哪不像。
        </p>
      </div>
    </main>
  )
}
