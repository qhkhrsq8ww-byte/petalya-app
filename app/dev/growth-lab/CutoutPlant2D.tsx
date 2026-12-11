'use client'

import type { CSSProperties } from 'react'
import type { CanonicalPlantState } from '@/src/botanical/core/canonical-state'

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const polar = (radius: number, angle: number) => ({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius })

function leafTransform(angle: number) {
  const side = Math.cos(angle) >= 0 ? 1 : -1
  const tilt = side * (18 + Math.abs(Math.sin(angle)) * 38)
  return { side, tilt }
}

/**
 * Renderer-only cut-out rig.
 * Organ identity, counts, anchors and phenology come exclusively from CanonicalPlantState.
 * Each leaf is a separate pivoted layer; wind motion is nested so it cannot overwrite
 * the authored attachment rotation or unfolding transform.
 */
export default function CutoutPlant2D({ state, wind = 0.35, lineReveal = true, showRig = false }: {
  state: CanonicalPlantState
  wind?: number
  lineReveal?: boolean
  showRig?: boolean
}) {
  const { growth, organs, visualRig } = state
  const stem = visualRig.stem
  const topAnchor = stem?.nodeAnchors.at(-1)
  const topX = 240 + (topAnchor?.x ?? 0) * 900
  const topY = 560 - (topAnchor?.y ?? 0.15) * 240
  const stemPath = `M 240 560 C ${240 + (topX - 240) * 0.12} 430, ${240 + (topX - 240) * 0.72} ${topY + 120}, ${topX} ${topY}`
  const flowerAnchor = visualRig.flowerAnchor
  const flowerX = 240 + (flowerAnchor?.x ?? topAnchor?.x ?? 0) * 900
  const flowerY = 560 - (flowerAnchor?.y ?? topAnchor?.y ?? 0.15) * 240
  const flower = visualRig.flower
  const flowerOrgan = organs.flower
  const opening = flower?.rayOpening ?? 0
  const rayCount = flowerOrgan?.rayFloretCount ?? 0
  const flowerScale = 0.62 + (flower?.budVolume ?? 0) * 0.25 + opening * 0.34
  const petalLength = 12 + opening * 31
  const isSeed = growth.emergence < 0.035
  const rootStyle: CSSProperties = { filter: 'url(#paper-grain)' }
  const rootOriginY = 560
  const taproot = organs.roots?.taproot
  const stemReveal = clamp(growth.emergence * 0.58 + growth.stemHeight * 0.42, 0, 1)

  return (
    <div className="relative h-full w-full overflow-hidden">
      <svg viewBox="0 0 480 620" role="img" aria-label="向日葵 cut-out 水彩局部动画实验" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="paper" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#faf6ed" />
            <stop offset="100%" stopColor="#e9dfcf" />
          </linearGradient>
          <linearGradient id="stemWash" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#71805a" />
            <stop offset="48%" stopColor="#a6a875" />
            <stop offset="100%" stopColor="#66784f" />
          </linearGradient>
          <linearGradient id="leafWash" x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#c0c397" />
            <stop offset="52%" stopColor="#82976b" />
            <stop offset="100%" stopColor="#536f4e" />
          </linearGradient>
          <linearGradient id="petalWash" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#d99a45" />
            <stop offset="55%" stopColor="#f0c36e" />
            <stop offset="100%" stopColor="#f7d99a" />
          </linearGradient>
          <radialGradient id="discWash">
            <stop offset="0%" stopColor="#49331f" />
            <stop offset="68%" stopColor="#72502c" />
            <stop offset="100%" stopColor="#9b7139" />
          </radialGradient>
          <filter id="paper-grain" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" seed="8" />
            <feColorMatrix values="0.25 0 0 0 0.72  0 0.25 0 0 0.68  0 0 0.25 0 0.56  0 0 0 0.12 0" />
            <feBlend in="SourceGraphic" mode="multiply" />
          </filter>
          <clipPath id="paperClip"><rect x="0" y="0" width="480" height="620" rx="22" /></clipPath>
        </defs>
        <g clipPath="url(#paperClip)">
          <rect width="480" height="620" fill="url(#paper)" />
          <path d="M42 560 C130 550 330 570 440 558" fill="none" stroke="#b8aa8e" strokeWidth="1" opacity=".45" />

          <g style={rootStyle}>
            {isSeed ? (
              <g transform="translate(240 548) rotate(-24)">
                <ellipse rx="12" ry="19" fill="#776044" stroke="#5b4935" strokeWidth="1.4" />
                <path d="M-2 -14 Q7 -3 2 13" fill="none" stroke="#c2a77c" strokeWidth="2" opacity=".8" />
                <path d="M-4 17 Q-1 27 5 31" fill="none" stroke="#a2a77a" strokeWidth="2.4" strokeLinecap="round" />
              </g>
            ) : (
              <>
                {/* Root system: independent axes grow below the soil line. */}
                {taproot && taproot.visibility > 0.002 && (
                  <g data-organ-id="root-taproot" transform={`translate(240 ${rootOriginY})`} opacity={taproot.visibility}>
                    <path d={`M0 0 Q${taproot.length * 42} 24 ${taproot.length * 26} ${taproot.length * 112}`} fill="none" stroke="#9a8867" strokeWidth={taproot.radius * 360} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - taproot.visibility : 0} pathLength="1" />
                  </g>
                )}
                {organs.roots?.laterals.map(root => {
                  const end = polar(root.length * 108, root.angle)
                  return (
                    <g key={`root-${root.id}`} data-organ-id={`root-${root.id}`} transform="translate(240 560)" opacity={root.visibility}>
                      <path d={`M0 0 Q${end.x * .35} ${end.y * .28} ${end.x} ${end.y}`} fill="none" stroke="#a49372" strokeWidth={Math.max(1, root.radius * 330)} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - root.visibility : 0} pathLength="1" />
                    </g>
                  )
                })}

                {/* Main stem is one growing line; canonical node anchors attach all leaves. */}
                <g data-layer="stem">
                  <path d={stemPath} fill="none" stroke="#526b49" strokeWidth="13" strokeLinecap="round" opacity=".18" />
                  <path d={stemPath} fill="none" stroke="url(#stemWash)" strokeWidth="9" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - stemReveal : 0} pathLength="1" />
                  <path d={stemPath} fill="none" stroke="#d1c89a" strokeWidth="2" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - stemReveal : 0} pathLength="1" opacity=".62" />
                  {stem?.nodeAnchors.map((anchor, index) => (
                    <circle key={`node-${index}`} cx={240 + anchor.x * 900} cy={560 - anchor.y * 240} r="2.2" fill="#647b52" opacity=".72" />
                  ))}
                </g>

                {/* Cotyledons: fixed petiole attachment, independent visibility. */}
                <g data-layer="cotyledons">
                  {organs.cotyledons.map(leaf => (
                    <g key={`cotyledon-${leaf.id}`} data-organ-id={`cotyledon-${leaf.id}`} transform={`translate(240 532) rotate(${leaf.angle * 180 / Math.PI}) scale(${leaf.visibility})`} opacity={leaf.visibility}>
                      <path d="M0 0 C-8 -26 9 -46 30 -48 C29 -22 16 -5 0 0Z" fill="#91a477" stroke="#647d56" strokeWidth="1.5" />
                      <path d="M0 0 Q12 -26 27 -43" fill="none" stroke="#d2d1a7" strokeWidth="1.2" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - leaf.visibility : 0} pathLength="1" />
                    </g>
                  ))}
                </g>

                {/* Each true leaf is a cut-out layer with a stable pivot at its node. */}
                <g data-layer="true-leaves">
                  {organs.leaves.map(leaf => {
                    const anchor = visualRig.leaves.find(item => item.organId === leaf.id)?.anchor
                    const x = 240 + (anchor?.x ?? 0) * 900
                    const y = 560 - (anchor?.y ?? 0) * 240
                    const { side, tilt } = leafTransform(leaf.angle)
                    const length = clamp(leaf.length * 190, 24, 102)
                    const petiole = length * (leaf.petioleLength / Math.max(leaf.length, 0.001))
                    const width = length * leaf.widthRatio * 0.34
                    const visible = clamp(leaf.visibility, 0, 1)
                    const unfold = clamp(leaf.unfold, 0, 1)
                    const swayStyle: CSSProperties = {
                      transformOrigin: '0% 0%',
                      transformBox: 'fill-box',
                      animation: wind <= 0.001 ? 'none' : `petalya-leaf-sway ${5.5 - wind * 3.5 + leaf.id % 4 * 0.35}s ease-in-out infinite alternate`,
                      animationDelay: `${leaf.id * -0.31}s`,
                    }
                    const outline = `M${petiole} 0 C${petiole + length * .12} -${width * .92} ${petiole + length * .55} -${width * 1.12} ${petiole + length} -${width * .08} C${petiole + length * .76} ${width * .72} ${petiole + length * .32} ${width * .68} ${petiole} 0Z`
                    return (
                      <g key={`leaf-${leaf.id}`} data-organ-id={`leaf-${leaf.id}`} data-attachment={`stem-node-${leaf.node}`} transform={`translate(${x} ${y}) rotate(${tilt}) scale(${side * (0.72 + unfold * 0.28)} 1)`} opacity={visible}>
                        <g style={swayStyle}>
                          <path d={`M0 0 Q${petiole * .55} -2 ${petiole} 0`} fill="none" stroke="#71815a" strokeWidth="3.4" strokeLinecap="round" />
                          <path d={outline} fill="url(#leafWash)" fillOpacity={lineReveal ? 0.12 + unfold * 0.88 : 1} stroke="#617951" strokeWidth="1.7" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - unfold : 0} pathLength="1" opacity={0.92 - leaf.senescence * .25} />
                          <path d={`M${petiole} 0 Q${petiole + length * .48} -${width * .05} ${petiole + length} -${width * .08}`} fill="none" stroke="#d4d2a7" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - unfold : 0} pathLength="1" />
                          {[0.34, 0.52, 0.68].map((ratio, index) => (
                            <g key={index} opacity=".68">
                              <path d={`M${petiole + length * ratio} -${width * .04} l${length * .13} -${width * (.48 - index * .08)}`} fill="none" stroke="#c8c99e" strokeWidth="1" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - unfold : 0} pathLength="1" />
                              <path d={`M${petiole + length * ratio} -${width * .04} l${length * .12} ${width * (.42 - index * .06)}`} fill="none" stroke="#c8c99e" strokeWidth="1" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - unfold : 0} pathLength="1" />
                            </g>
                          ))}
                        </g>
                      </g>
                    )
                  })}
                </g>

                {/* Flower head is its own replaceable pose group. Counts and disc florets are engine-owned. */}
                {flower && flower.visibility > 0.002 && flowerOrgan && (
                  <g data-layer="flower-head" data-ray-floret-count={rayCount} transform={`translate(${flowerX} ${flowerY}) rotate(${flower.headDroop * 18}) scale(${flowerScale})`}>
                    <g data-layer="bracts">
                      {Array.from({ length: 12 }, (_, index) => index * 30).map(angle => (
                        <g key={angle} transform={`rotate(${angle}) translate(0 5)`}>
                          <path d="M0 0 C-8 9 -8 25 0 31 C8 25 8 9 0 0Z" fill="#75865b" stroke="#586d49" strokeWidth="1.1" />
                        </g>
                      ))}
                    </g>
                    <g data-layer="ray-florets">
                      {Array.from({ length: rayCount }, (_, index) => (360 / Math.max(rayCount, 1)) * index).map(angle => (
                        <g key={angle} transform={`rotate(${angle}) translate(0 -${petalLength * .28}) scale(1 ${0.35 + opening * .9})`}>
                          <path d="M0 2 C-8 -8 -11 -27 0 -43 C11 -27 8 -8 0 2Z" fill="url(#petalWash)" stroke="#c68a3c" strokeWidth="1.2" />
                          <path d="M0 -4 Q1 -21 0 -37" fill="none" stroke="#f8e3b2" strokeWidth="1" opacity=".75" />
                        </g>
                      ))}
                    </g>
                    <ellipse cx="0" cy="0" rx={12 + opening * 27} ry={12 + opening * 27} fill="url(#discWash)" stroke="#6e4c2a" strokeWidth="2" />
                    <g data-layer="disc-florets">
                      {organs.discFlorets.map(floret => {
                        const radius = (0.75 + floret.sizeVariation * 0.55) * (0.82 + floret.seedFill * 0.24)
                        const fill = floret.seedFill > 0.55 ? '#49331f' : floret.anthesis > 0.4 ? '#c69b55' : '#38291d'
                        return <circle key={floret.id} data-organ-id={`disc-floret-${floret.id}`} cx={floret.x * 175} cy={floret.y * 175} r={radius} fill={fill} opacity={clamp(floret.visibility, 0, 1) * 0.9} />
                      })}
                    </g>
                    {opening < .16 && <path d="M-10 -5 Q0 -25 10 -5 Q14 9 0 14 Q-14 9 -10 -5Z" fill="#6f8053" stroke="#526746" strokeWidth="2" />}
                  </g>
                )}
              </>
            )}
          </g>

          {showRig && (
            <g data-layer="rig-debug" pointerEvents="none">
              {stem?.nodeAnchors.map((anchor, index) => {
                const x = 240 + anchor.x * 900
                const y = 560 - anchor.y * 240
                return <g key={"rig-node-" + index}><circle cx={x} cy={y} r="5" fill="#f5e7c7" stroke="#7b6544" strokeWidth="1.5" /><text x={x + 7} y={y - 6} fontSize="8" fill="#66563f">N{index + 1}</text></g>
              })}
              {visualRig.leaves.map(leaf => {
                const x = 240 + leaf.anchor.x * 900
                const y = 560 - leaf.anchor.y * 240
                return <circle key={"rig-leaf-" + leaf.organId} cx={x} cy={y} r="3.5" fill="#d66d42" stroke="#fff7e8" strokeWidth="1" />
              })}
              {flowerAnchor && <circle cx={flowerX} cy={flowerY} r="7" fill="none" stroke="#b65b3f" strokeWidth="2" strokeDasharray="3 2" /> }
            </g>
          )}
          <g fill="#8b7b61" fontFamily="Georgia,serif" opacity=".75">
            <text x="24" y="34" fontSize="11" letterSpacing="2">HELIANTHUS ANNUUS</text>
            <text x="24" y="52" fontSize="9" letterSpacing="1.2">NATURAL PHENOLOGY STUDY</text>
          </g>
          <path d="M18 590 H462" stroke="#b8aa8e" strokeWidth=".8" opacity=".55" />
          <text x="24" y="608" fontSize="9" fill="#8b7b61" letterSpacing="1">CUT-OUT / LINE REVEAL / LOCAL MOTION</text>
        </g>
      </svg>
      <style jsx>{`
        @keyframes petalya-leaf-sway {
          from { transform: rotate(-1.2deg); }
          to { transform: rotate(1.2deg); }
        }
      `}</style>
    </div>
  )
}
