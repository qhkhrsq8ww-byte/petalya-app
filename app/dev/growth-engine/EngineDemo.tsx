'use client'

import { useEffect, useMemo, useState } from 'react'
import { evaluateGrowth, type GrowthState } from '@/src/botanical/core/growth'
import { describePlantOrgans, type PlantOrganModel } from '@/src/botanical/core/organs'
import { mapHumanRhythmsToEnvironment } from '@/src/botanical/core/environment'

const MAX_DAY = 80
const GROUND = 470
const BASE_X = 210
const PX = 205

const STAGE_NAMES = ['萌芽', '出土', '真叶', '茎秆', '孕蕾', '盛开', '结实', '成熟']
const POSTURE_NAMES: Record<string, string> = { flourishing: '生机', poised: '舒展', resting: '静养' }
const POSTURE_ANGLE: Record<string, number> = { flourishing: 4, poised: 0, resting: -8 }
const SEEDS = ['sunflower-a', 'sunflower-b', 'sunflower-c', 'sunflower-d', 'sunflower-e']

const RHYTHMS = {
  neutral: { movement: 0.5, sleep: 0.5, heartRateTrend: 0.5 },
  low: { movement: 0.15, sleep: 0.15, heartRateTrend: 0.15 },
  high: { movement: 0.85, sleep: 0.85, heartRateTrend: 0.85 },
} as const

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

function lerp(a: number[], b: number[], t: number) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * Math.min(1, Math.max(0, t))))
}
const GREEN = [125, 143, 94]
const DRY = [176, 138, 74]

function Blueprint({ growth, organs, width, compact = false }: { growth: GrowthState; organs: PlantOrganModel; width: number; compact?: boolean }) {
  const stem = organs.stem
  const stemPx = (stem?.height ?? 0) * PX
  const leanRad = ((stem?.lean ?? 0) * Math.PI) / 180
  const point = (ratio: number) => {
    const h = stemPx * ratio
    return { x: BASE_X + Math.tan(leanRad) * h + Math.sin(ratio * Math.PI) * 5, y: GROUND - h }
  }
  const top = point(1)
  const flower = organs.flower
  const roots = organs.roots
  const hue = flower?.colorHue ?? 43
  const sat = flower?.colorSaturation ?? 0.9
  const headDroop = (flower?.headDroop ?? 0) * 22

  return (
    <svg viewBox="0 0 420 600" width={width} style={{ display: 'block', overflow: 'visible' }} role="img" aria-label="engine organ blueprint">
      <line x1="30" y1={GROUND} x2="390" y2={GROUND} stroke="#c2b39a" strokeDasharray="3 6" strokeWidth="1" />

      {!compact && roots && (
        <g opacity={roots.taproot.visibility} stroke="#b9a17e" fill="none" strokeLinecap="round">
          <path d={`M ${BASE_X} ${GROUND} C ${BASE_X - 4} ${GROUND + 40}, ${BASE_X + 4} ${GROUND + 80}, ${BASE_X - 2} ${GROUND + roots.taproot.length * 190}`} strokeWidth={2.4} />
          {roots.laterals.map((root) => {
            const t = 0.25 + (root.id / 9) * 0.55
            const y = GROUND + roots.taproot.length * 190 * t
            const len = root.length * 170
            const dx = Math.cos(root.angle) * len
            const dy = Math.abs(Math.sin(root.angle)) * len * 0.55 + 10
            return <path key={root.id} d={`M ${BASE_X} ${y} Q ${BASE_X + dx * 0.5} ${y + dy * 0.4}, ${BASE_X + dx} ${y + dy}`} strokeWidth={1.6} opacity={root.visibility} />
          })}
        </g>
      )}

      {stem && (
        <>
          <path d={`M ${BASE_X} ${GROUND} Q ${(BASE_X + top.x) / 2} ${(GROUND + top.y) / 2} ${top.x} ${top.y}`} stroke="#718957" strokeWidth={4.2} fill="none" strokeLinecap="round" />
          {stem.nodeHeights.map((h, i) => {
            const ratio = h / Math.max(stem.height, 0.001)
            const p = point(ratio)
            const vis = stem.nodeVisibility[i] ?? 0
            return <circle key={i} cx={p.x} cy={p.y} r={2.6} fill="#5f6f45" opacity={vis} />
          })}
        </>
      )}

      {organs.cotyledons.map((c) => {
        const p = point(0.04)
        return (
          <ellipse
            key={c.id}
            cx={p.x + (c.id === 0 ? -11 : 11)}
            cy={p.y}
            rx={c.length * PX * 0.55}
            ry={c.length * PX * 0.22}
            fill={`rgb(${lerp(GREEN, DRY, c.senescence).join(',')})`}
            opacity={c.visibility}
            transform={`rotate(${c.id === 0 ? -22 : 22} ${p.x + (c.id === 0 ? -11 : 11)} ${p.y})`}
          />
        )
      })}

      {organs.leaves.map((leaf) => {
        const p = point(leaf.heightRatio)
        const L = Math.max(4, leaf.length * PX * 0.9 * (0.4 + 0.6 * leaf.unfold))
        const w = Math.max(2, L * leaf.widthRatio * 0.42 * (0.5 + 0.5 * leaf.unfold))
        const side = Math.sin(leaf.angle) >= 0 ? 1 : -1
        const droopY = L * (0.15 + leaf.droop * 0.85)
        const fill = `rgb(${lerp(GREEN, DRY, leaf.senescence).join(',')})`
        const d = `M0,0 C ${L * 0.28},${-w} ${L * 0.68},${-w * 0.55} ${L},${droopY} C ${L * 0.62},${w * 0.35} ${L * 0.28},${w * 0.45} 0,0`
        return (
          <g key={leaf.id} transform={`translate(${p.x},${p.y}) scale(${side},1)`} opacity={leaf.visibility}>
            <path d={d} fill={fill} stroke="rgba(58,52,40,.18)" strokeWidth="0.6" />
            <line x1="0" y1="0" x2={L * 0.92} y2={droopY * 0.92} stroke="rgba(58,52,40,.25)" strokeWidth="0.6" />
          </g>
        )
      })}

      {flower && (
        <g transform={`translate(${top.x},${top.y}) rotate(${headDroop})`} opacity={flower.visibility}>
          {flower.openness < 0.22 &&
            Array.from({ length: 10 }).map((_, i) => {
              const a = (i * 36 * Math.PI) / 180
              const r0 = 6 + 26 * flower.budScale
              return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * (r0 + 8)} y2={Math.sin(a) * (r0 + 8)} stroke="#7d8f5e" strokeWidth="2.4" opacity={0.85} />
            })}
          <circle r={6 + 30 * (0.35 * flower.budScale + 0.65 * flower.openness)} fill={`hsl(${hue}, ${Math.round(sat * 82)}%, 62%)`} />
          <circle r={3 + 16 * (0.35 * flower.budScale + 0.65 * flower.openness)} fill={`hsl(${hue}, ${Math.round(sat * 55)}%, ${42 - 12 * flower.discMaturity}%)`} />
          {flower.seedFill > 0.05 && <circle r={3 + 10 * flower.seedFill} fill={`hsl(${hue + 10}, ${Math.round(sat * 40)}%, ${30 - 8 * flower.discMaturity}%)`} opacity={0.85} />}
          {flower.openness > 0.05 &&
            Array.from({ length: Math.max(6, Math.round(flower.rayFloretCount / 3)) }).map((_, i) => {
              const a = (i * 360) / Math.max(6, Math.round(flower.rayFloretCount / 3))
              const rad = a * Math.PI / 180
              const r0 = 6 + 30 * (0.35 * flower.budScale + 0.65 * flower.openness)
              const r1 = r0 + 5 + 12 * flower.openness
              return <line key={i} x1={Math.cos(rad) * r0} y1={Math.sin(rad) * r0} x2={Math.cos(rad) * r1} y2={Math.sin(rad) * r1} stroke={`hsl(${hue}, ${Math.round(sat * 88)}%, 58%)`} strokeWidth="2.2" opacity={0.9 - flower.rayFloretAbscission * 0.6} />
            })}
        </g>
      )}
    </svg>
  )
}

function Watercolor({ growth, stage, artStyle }: { growth: GrowthState; stage: number; artStyle: 'figma' | 'vintage' }) {
  const angle = (POSTURE_ANGLE[growth.posture] ?? 0) + (growth.senescence > 0.1 ? 2 : 0)
  const hue = growth.variation.flowerHue + growth.response.flowerHueShift * 0.6
  if (artStyle === 'vintage') {
    return (
      <figure style={{ margin: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {stage === 5 ? (
          <img src="/demo-art/vintage-sunflower-01.jpg" alt="" style={{ width: '100%', maxHeight: 500, objectFit: 'contain' }} />
        ) : (
          <img src={`/demo-art/stage-0${stage + 1}.png`} alt="" style={{ width: '100%', maxHeight: 500, objectFit: 'contain', filter: 'saturate(.9)' }} />
        )}
        <figcaption style={{ fontSize: 11, color: '#82745e', marginTop: 6 }}>
          {stage === 5 ? '复古植物版画（公共领域，风格参考）' : '该阶段暂无复古版画，暂用 Figma 水彩占位'}
        </figcaption>
      </figure>
    )
  }
  if (stage === 5) {
    return (
      <div style={{ position: 'relative', width: '100%', aspectRatio: '4 / 5', maxHeight: 520 }}>
        <img src="/demo-art/layer-lower.png" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
        <img src="/demo-art/layer-bud.png" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: `rotate(${angle * 0.35}deg)`, transformOrigin: '45.7% 54.7%' }} />
        <img src="/demo-art/layer-upper.png" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: `rotate(${angle}deg)`, transformOrigin: '51.3% 46%', filter: `hue-rotate(${hue}deg)` }} />
      </div>
    )
  }
  return (
    <img
      src={`/demo-art/stage-0${stage + 1}.png`}
      alt=""
      style={{ width: '100%', maxHeight: 520, objectFit: 'contain', transform: `rotate(${angle * 0.25}deg)`, transformOrigin: '50% 96%', filter: `hue-rotate(${hue * 0.4}deg)` }}
    />
  )
}

export default function EngineDemo() {
  const [day, setDay] = useState(55)
  const [seed, setSeed] = useState('sunflower-a')
  const [rhythm, setRhythm] = useState<'neutral' | 'low' | 'high'>('neutral')
  const [artStyle, setArtStyle] = useState<'figma' | 'vintage'>('figma')
  const [playing, setPlaying] = useState(false)

  // The CI render matrix addresses this page with ?day=N. Hydrate the
  // requested day before capturing so every artifact represents its filename.
  useEffect(() => {
    const requestedDay = Number(new URLSearchParams(window.location.search).get('day'))
    if (window.location.search.includes('day=') && Number.isFinite(requestedDay)) {
      setDay(Math.max(0, Math.min(MAX_DAY, Math.floor(requestedDay))))
    }
  }, [])

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setDay((d) => (d >= MAX_DAY ? 0 : d + 1)), 650)
    return () => window.clearInterval(id)
  }, [playing])

  const environment = useMemo(() => mapHumanRhythmsToEnvironment(RHYTHMS[rhythm]), [rhythm])
  const growth = useMemo(() => evaluateGrowth({ seed, ageDays: day, environment }), [seed, day, environment])
  const organs = useMemo(() => describePlantOrgans(growth), [growth])
  const stage = visualStage(growth.biologicalAgeDays)
  const strip = useMemo(
    () => SEEDS.map((s) => evaluateGrowth({ seed: s, ageDays: day, environment })),
    [day, environment],
  )

  return (
    <main style={{ minHeight: '100vh', background: '#eee7d9', color: '#3a3428', fontFamily: '"Noto Serif SC","Songti SC",serif', padding: '28px 20px 48px' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <header style={{ borderBottom: '1px solid #b9aa91', paddingBottom: 14 }}>
          <p style={{ margin: 0, fontSize: 11, letterSpacing: '.28em', color: '#82745e' }}>PETALYA / ENGINE × ART</p>
          <h1 style={{ margin: '8px 0 4px', fontWeight: 400, fontSize: 30 }}>引擎解剖图 × 水彩</h1>
          <p style={{ margin: 0, fontSize: 13, color: '#82745e' }}>
            左侧是 <code>describePlantOrgans</code> 输出的器官结构（茎节、叶序、花盘、根系），右侧是同日龄的水彩素材；同一套参数驱动两边。
          </p>
        </header>

        <section style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', margin: '18px 0', padding: '12px 16px', background: '#f6f0e5', border: '1px solid #c8bba5', borderRadius: 14 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 300px', fontSize: 13 }}>
            第 <strong style={{ minWidth: 22, textAlign: 'right' }}>{day}</strong> / {MAX_DAY} 天
            <input type="range" min={0} max={MAX_DAY} value={day} onChange={(e) => setDay(Number(e.target.value))} style={{ flex: 1, accentColor: '#7d865f' }} />
          </label>
          <button type="button" onClick={() => setPlaying((v) => !v)} style={{ padding: '6px 12px', borderRadius: 9, border: '1px solid #8d7f66', background: playing ? '#7d865f' : 'transparent', color: playing ? '#fff' : '#3a3428', fontSize: 12.5, cursor: 'pointer' }}>
            {playing ? '暂停' : '逐日播放'}
          </button>
          <input value={seed} onChange={(e) => setSeed(e.target.value)} aria-label="seed" style={{ width: 150, padding: '6px 9px', borderRadius: 9, border: '1px solid #c8bba5', background: '#fffdf8', fontSize: 12.5 }} />
          <div style={{ display: 'flex', gap: 5 }}>
            {(['neutral', 'low', 'high'] as const).map((k) => (
              <button key={k} type="button" onClick={() => setRhythm(k)} style={{ padding: '6px 10px', borderRadius: 9, border: '1px solid #c8bba5', background: rhythm === k ? '#e9dfcf' : 'transparent', fontSize: 12, cursor: 'pointer' }}>
                {k === 'neutral' ? '节奏中性' : k === 'low' ? '低节奏' : '高节奏'}
              </button>
            ))}
            <button type="button" onClick={() => setArtStyle((v) => (v === 'figma' ? 'vintage' : 'figma'))} style={{ padding: '6px 10px', borderRadius: 9, border: '1px solid #c8bba5', background: artStyle === 'vintage' ? '#e9dfcf' : 'transparent', fontSize: 12, cursor: 'pointer' }}>
              {artStyle === 'vintage' ? '风格：复古版画' : '风格：Figma 水彩'}
            </button>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 16 }}>
          <div style={{ background: '#f6f0e5', border: '1px solid #c8bba5', borderRadius: 14, padding: 12 }}>
            <p style={{ margin: '0 0 6px', fontSize: 11, letterSpacing: '.2em', color: '#82745e' }}>ENGINE BLUEPRINT</p>
            <Blueprint growth={growth} organs={organs} width={420} />
            <div style={{ marginTop: 8, fontSize: 11.5, lineHeight: 1.8, color: '#6f5b49', fontVariantNumeric: 'tabular-nums' }}>
              <div>阶段 {STAGE_NAMES[stage]} · 生物龄 {growth.biologicalAgeDays.toFixed(1)} 天 · 节奏 {growth.response.rhythmScore.toFixed(2)} · 步伐 {growth.response.pace.toFixed(3)}</div>
              <div>茎节 {organs.stem?.internodes.length ?? 0} · 叶 {organs.leaves.length} · 根 {organs.roots ? 1 + organs.roots.laterals.length : 0} · 花盘开合 {growth.flowerOpen.toFixed(2)} · 充实 {organs.flower?.seedFill.toFixed(2) ?? '0.00'}</div>
            </div>
          </div>
          <div style={{ background: '#f6f0e5', border: '1px solid #c8bba5', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column' }}>
            <p style={{ margin: '0 0 6px', fontSize: 11, letterSpacing: '.2em', color: '#82745e' }}>WATERCOLOUR · 同日龄</p>
            <div style={{ flex: 1, display: 'grid', placeItems: 'center' }}>
              <Watercolor growth={growth} stage={stage} artStyle={artStyle} />
            </div>
            <div style={{ marginTop: 8, fontSize: 11.5, lineHeight: 1.8, color: '#6f5b49' }}>
              <div>姿态 {POSTURE_NAMES[growth.posture]} · 花色 {Math.round(growth.variation.flowerHue + growth.response.flowerHueShift)}° · 饱和 {growth.response.flowerSaturation.toFixed(2)}</div>
              <div>盛放期使用 06 三层素材，花头按姿态旋转；其余阶段为整株原画</div>
            </div>
          </div>
        </section>

        <section style={{ marginTop: 16, background: '#f6f0e5', border: '1px solid #c8bba5', borderRadius: 14, padding: 12 }}>
          <p style={{ margin: '0 0 4px', fontSize: 11, letterSpacing: '.2em', color: '#82745e' }}>FIVE SEEDS · 同日对比</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gap: 8 }}>
            {strip.map((g, i) => {
              const o = describePlantOrgans(g)
              return (
                <div key={SEEDS[i]} style={{ textAlign: 'center' }}>
                  <Blueprint growth={g} organs={o} width={180} compact />
                  <p style={{ margin: '2px 0 0', fontSize: 10.5, color: '#6f5b49' }}>
                    {STAGE_NAMES[visualStage(g.biologicalAgeDays)]} · 叶 {o.leaves.length} · 倾斜 {(g.variation.stemLean + g.response.postureLean).toFixed(1)}°
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        <section style={{ marginTop: 16, background: '#f6f0e5', border: '1px solid #c8bba5', borderRadius: 14, padding: 12 }}>
          <p style={{ margin: '0 0 8px', fontSize: 11, letterSpacing: '.2em', color: '#82745e' }}>VINTAGE BOTANICAL · 风格参考（公共领域）</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
            {[
              ['/demo-art/vintage-sunflower-01.jpg', 'Helianthus annuus 植物图鉴（Wikimedia Commons，公共领域）'],
              ['/demo-art/vintage-sunflower-02.jpg', 'Helianthus annuus 手绘水彩（公共领域）'],
            ].map(([src, cap]) => (
              <figure key={src} style={{ margin: 0, background: 'radial-gradient(120% 90% at 50% 40%, #faf4e8 0%, #eee2cf 70%)', borderRadius: 10, padding: 8, textAlign: 'center' }}>
                <img src={src} alt="" style={{ width: '100%', maxHeight: 360, objectFit: 'contain' }} />
                <figcaption style={{ fontSize: 10.5, color: '#82745e', marginTop: 6 }}>{cap}</figcaption>
              </figure>
            ))}
          </div>
          <p style={{ margin: '8px 0 0', fontSize: 11.5, color: '#82745e', lineHeight: 1.8 }}>
            说明：这些是公共领域的老植物版画，气质接近你喜欢的 Redouté 风格，只用于演示观感。真正的生长动画仍需要分阶段绘制；版画多为“盛放单株”，覆盖不了种子→幼苗→花苞的连续变化。
          </p>
        </section>

        <p style={{ marginTop: 14, fontSize: 12, lineHeight: 1.9, color: '#82745e' }}>
          读法：解剖图完全来自引擎，能看到叶序（黄金角）、逐节伸长的茎、苞片、花盘开合与充实、根系与侧根，以及环境节奏对姿态/花色的影响。
          右侧水彩是“同日龄最近原画 + 姿态旋转”的近似——要看到叶片逐片展开、花瓣逐片开合，需要 Figma 的叶片与花瓣分层。
        </p>
      </div>
    </main>
  )
}
