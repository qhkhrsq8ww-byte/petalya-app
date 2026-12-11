'use client'

import type { CSSProperties } from 'react'
import type { CanonicalPlantState } from '@/src/botanical/core/canonical-state'

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const PETALS = Array.from({ length: 24 }, (_, index) => index * 15)

function leafTransform(angle: number) {
  const side = Math.cos(angle) >= 0 ? 1 : -1
  const tilt = side * (18 + Math.abs(Math.sin(angle)) * 38)
  return { side, tilt }
}

/**
 * Experimental watercolor cut-out renderer.
 * The engine owns all organ counts, anchors and growth channels; this file only paints them.
 */
export default function CutoutPlant2D({ state, wind = 0.35, lineReveal = true }: {
  state: CanonicalPlantState
  wind?: number
  lineReveal?: boolean
}) {
  const growth = state.growth
  const topAnchor = state.visualRig.stem?.nodeAnchors.at(-1)
  const topX = 240 + (topAnchor?.x ?? 0) * 900
  const topY = 560 - (topAnchor?.y ?? 0.15) * 240
  const stemPath = `M 240 560 C ${240 + (topX - 240) * 0.12} 430, ${240 + (topX - 240) * 0.72} ${topY + 120}, ${topX} ${topY}`
  const flowerAnchor = state.visualRig.flowerAnchor
  const flowerX = 240 + (flowerAnchor?.x ?? topAnchor?.x ?? 0) * 900
  const flowerY = 560 - (flowerAnchor?.y ?? topAnchor?.y ?? 0.15) * 240
  const flower = state.visualRig.flower
  const opening = flower?.rayOpening ?? 0
  const flowerScale = 0.48 + opening * 0.62
  const petalLength = 12 + opening * 31
  const isSeed = growth.emergence < 0.035
  const rootStyle: CSSProperties = { filter: 'url(#paper-grain)' }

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
            <stop offset="0%" stopColor="#aeb78a" />
            <stop offset="52%" stopColor="#7e9568" />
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
                <path d={stemPath} fill="none" stroke="#526b49" strokeWidth="13" strokeLinecap="round" opacity=".18" />
                <path d={stemPath} fill="none" stroke="url(#stemWash)" strokeWidth="9" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - growth.emergence : 0} pathLength="1" />
                <path d={stemPath} fill="none" stroke="#d1c89a" strokeWidth="2" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - growth.emergence : 0} pathLength="1" opacity=".62" />
                {state.organs.cotyledons.map((leaf) => (
                  <g key={`cotyledon-${leaf.id}`} transform={`translate(240 532) rotate(${leaf.id === 0 ? -34 : 34}) scale(${leaf.visibility})`} opacity={leaf.visibility}>
                    <path d="M0 0 C-8 -26 9 -46 30 -48 C29 -22 16 -5 0 0Z" fill="#91a477" stroke="#647d56" strokeWidth="1.5" />
                    <path d="M0 0 Q12 -26 27 -43" fill="none" stroke="#d2d1a7" strokeWidth="1.2" />
                  </g>
                ))}
                {state.organs.leaves.map((leaf) => {
                  const anchor = state.visualRig.leaves.find((item) => item.organId === leaf.id)?.anchor
                  const x = 240 + (anchor?.x ?? 0) * 900
                  const y = 560 - (anchor?.y ?? 0) * 240
                  const { side, tilt } = leafTransform(leaf.angle)
                  const length = clamp(leaf.length * 190, 24, 102)
                  const visible = clamp(leaf.visibility, 0, 1)
                  const unfold = clamp(leaf.unfold, 0, 1)
                  const swayStyle: CSSProperties = { transformOrigin: '0px 0px', animation: `petalya-leaf-sway ${5.5 - wind * 3.5 + leaf.id % 4 * 0.35}s ease-in-out infinite alternate`, animationDelay: `${leaf.id * -0.31}s` }
                  return (
                    <g key={`leaf-${leaf.id}`} transform={`translate(${x} ${y}) scale(${visible})`}>
                      <g transform={`rotate(${tilt}) scale(${side * (0.72 + unfold * 0.28)} 1)`} style={swayStyle}>
                        <path d={`M0 0 Q${length * .22} -${length * .34} ${length * .62} -${length * .28} Q${length * .95} -${length * .08} ${length} 0 Q${length * .63} ${length * .2} ${length * .18} ${length * .08}Z`} fill="url(#leafWash)" fillOpacity={lineReveal ? 0.12 + unfold * 0.88 : 1} stroke="#617951" strokeWidth="1.7" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - unfold : 0} pathLength="1" opacity={0.92 - leaf.senescence * .25} />
                        <path d={`M0 0 Q${length * .48} -${length * .05} ${length} 0`} fill="none" stroke="#d4d2a7" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={lineReveal ? 1 - unfold : 0} pathLength="1" />
                        <path d={`M${length * .35} -${length * .035} l${length * .15} -${length * .12} M${length * .55} -${length * .025} l${length * .15} -${length * .12} M${length * .7} 0 l${length * .12} ${length * .08}`} fill="none" stroke="#c8c99e" strokeWidth="1" opacity=".62" />
                      </g>
                    </g>
                  )
                })}
                {flower && flower.visibility > 0.002 && (
                  <g transform={`translate(${flowerX} ${flowerY}) rotate(${flower.headDroop * 18}) scale(${flowerScale})`}>
                    <g className="petalya-flower-open">
                      {PETALS.map((angle) => (
                        <g key={angle} transform={`rotate(${angle}) translate(0 -${petalLength * .28}) scale(1 ${0.35 + opening * .9})`}>
                          <path d="M0 2 C-8 -8 -11 -27 0 -43 C11 -27 8 -8 0 2Z" fill="url(#petalWash)" stroke="#c68a3c" strokeWidth="1.2" />
                          <path d="M0 -4 Q1 -21 0 -37" fill="none" stroke="#f8e3b2" strokeWidth="1" opacity=".75" />
                        </g>
                      ))}
                    </g>
                    <ellipse cx="0" cy="0" rx={12 + opening * 27} ry={12 + opening * 27} fill="url(#discWash)" stroke="#6e4c2a" strokeWidth="2" />
                    {Array.from({ length: 84 }, (_, index) => {
                      const angle = index * 2.39996
                      const radius = Math.sqrt((index + .5) / 84) * (10 + opening * 23)
                      return <circle key={index} cx={Math.cos(angle) * radius} cy={Math.sin(angle) * radius} r={1 + (index % 3) * .22} fill={index % 2 ? '#c69b55' : '#38291d'} opacity=".8" />
                    })}
                    {opening < .16 && <path d="M-10 -5 Q0 -25 10 -5 Q14 9 0 14 Q-14 9 -10 -5Z" fill="#6f8053" stroke="#526746" strokeWidth="2" />}
                  </g>
                )}
              </>
            )}
          </g>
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
