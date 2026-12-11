'use client'

import type { CanonicalPlantState } from '@/src/botanical/core/canonical-state'

const KEYFRAMES = [
  { label: '萌芽', file: 'sunflower-01-germination.png' },
  { label: '出土', file: 'sunflower-02-emergence.png' },
  { label: '展叶', file: 'sunflower-03-leaves.png' },
  { label: '伸茎', file: 'sunflower-04-stem.png' },
  { label: '孕蕾', file: 'sunflower-05-bud.png' },
  { label: '盛开', file: 'sunflower-06-blooming.png' },
  { label: '结籽', file: 'sunflower-07-seed.png' },
  { label: '成熟', file: 'sunflower-08-maturation.png' },
] as const

/**
 * First watercolor runtime adapter: one intact authored pose at a time.
 * It consumes the engine-selected keyframe and never derives phenology locally.
 * Local cut-out rigs and per-organ reveals are deliberately a later layer.
 */
export default function WatercolorPlant2D({ state }: { state: CanonicalPlantState }) {
  const keyframe = KEYFRAMES[state.keyframe.index] ?? KEYFRAMES[KEYFRAMES.length - 1]
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <img
        key={keyframe.file}
        src={`/botanical/sunflower/art-reference/${keyframe.file}`}
        alt={`向日葵水彩阶段：${keyframe.label}`}
        className="h-full w-full object-contain"
        draggable={false}
      />
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#c8bba5]/70 bg-[#f6f0e5]/85 px-3 py-1 text-xs text-[#82745e] backdrop-blur-sm">
        {keyframe.label} · 姿态图 {String(state.keyframe.index + 1).padStart(2, '0')}/08
      </div>
    </div>
  )
}
