'use client'

import { useEffect, useMemo, useState } from 'react'
import { evaluateGrowth } from '@/src/botanical/core/growth'

const SEEDS = ['sunflower-a', 'sunflower-b', 'sunflower-c', 'sunflower-d', 'sunflower-e']
const LAGS = [0, 2, 4, 6, 8]
const STAGE_NAMES = ['萌芽', '出土', '真叶', '茎秆', '孕蕾', '盛开', '结实', '成熟']
const POSTURE_NAMES: Record<string, string> = { flourishing: '生机', poised: '舒展', resting: '静养' }
const MAX_DAY = 80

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

export default function BridgeDemo() {
  const [day, setDay] = useState(60)
  const [mode, setMode] = useState<'sync' | 'staggered'>('staggered')
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setDay((d) => (d >= MAX_DAY ? 0 : d + 1))
    }, 600)
    return () => window.clearInterval(id)
  }, [playing])

  const plants = useMemo(
    () =>
      SEEDS.map((seed, index) => {
        const lag = mode === 'staggered' ? LAGS[index] : 0
        const plantDay = Math.max(0, day - lag)
        const growth = evaluateGrowth({ seed, ageDays: plantDay })
        const stage = visualStage(growth.biologicalAgeDays)
        const posture = growth.posture
        const src = stage === 5 ? `/demo-art/bloom-${posture}.png` : `/demo-art/stage-0${stage + 1}.png`
        const lean = growth.variation.stemLean + growth.response.postureLean
        const scale = stage === 5 ? 0.92 + growth.variation.bloomScale * 0.08 : 1
        const hue = stage === 5 ? growth.variation.flowerHue + growth.response.flowerHueShift * 0.6 : 0
        const saturate = stage === 5 ? growth.response.flowerSaturation : 1
        return { seed, index, lag, plantDay, growth, stage, posture, src, lean, scale, hue, saturate }
      }),
    [day, mode],
  )

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#eee7d9',
        color: '#3a3428',
        fontFamily: '"Noto Serif SC", "Songti SC", serif',
        padding: '32px 20px 56px',
      }}
    >
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <header style={{ borderBottom: '1px solid #b9aa91', paddingBottom: 18 }}>
          <p style={{ margin: 0, fontSize: 11, letterSpacing: '.28em', color: '#82745e' }}>PETALYA / GROWTH × ART</p>
          <h1 style={{ margin: '10px 0 4px', fontWeight: 400, fontSize: 32 }}>五株向日葵 · 当前水彩素材</h1>
          <p style={{ margin: 0, fontSize: 13, color: '#82745e' }}>
            生长由 <code>evaluateGrowth</code> 驱动；画面使用现有 8 张阶段原画 + 3 张盛放姿态。个体差异目前只到变换层。
          </p>
        </header>

        <section
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 14,
            margin: '20px 0 8px',
            padding: '14px 16px',
            background: '#f6f0e5',
            border: '1px solid #c8bba5',
            borderRadius: 16,
          }}
        >
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 320px', fontSize: 13 }}>
            第 <strong style={{ minWidth: 24, textAlign: 'right' }}>{day}</strong> / {MAX_DAY} 天
            <input
              type="range"
              min={0}
              max={MAX_DAY}
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              style={{ flex: 1, accentColor: '#7d865f' }}
            />
          </label>
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            style={{
              padding: '7px 14px',
              borderRadius: 10,
              border: '1px solid #8d7f66',
              background: playing ? '#7d865f' : 'transparent',
              color: playing ? '#fff' : '#3a3428',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {playing ? '暂停' : '逐日播放'}
          </button>
          <div style={{ display: 'flex', gap: 6 }}>
            {(
              [
                ['sync', '同步播种'],
                ['staggered', '错峰 0/2/4/6/8 天'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                style={{
                  padding: '7px 12px',
                  borderRadius: 10,
                  border: '1px solid #c8bba5',
                  background: mode === key ? '#e9dfcf' : 'transparent',
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 12, marginTop: 18 }}>
          {plants.map((p) => (
            <article
              key={p.seed}
              style={{
                background: '#f6f0e5',
                border: '1px solid #c8bba5',
                borderRadius: 14,
                padding: 10,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  height: 300,
                  borderRadius: 10,
                  background: 'radial-gradient(120% 90% at 50% 35%, #f8f2e6 0%, #eee2cf 70%, #e7d9c2 100%)',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={p.src}
                  alt=""
                  draggable={false}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    transformOrigin: '50% 96%',
                    transform: `rotate(${p.lean}deg) scale(${p.scale})`,
                    filter: `hue-rotate(${p.hue}deg) saturate(${p.saturate})`,
                    transition: 'transform 700ms cubic-bezier(.2,.8,.2,1), filter 700ms ease',
                  }}
                />
              </div>
              <div style={{ marginTop: 8, fontSize: 11.5, lineHeight: 1.7, color: '#6f5b49' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#3a3428' }}>{STAGE_NAMES[p.stage]}</span>
                  <span>{POSTURE_NAMES[p.posture]}</span>
                </div>
                <div>
                  {mode === 'staggered' ? `播种早 ${p.lag} 天 · ` : ''}第 {p.plantDay} 天
                </div>
                <div style={{ fontVariantNumeric: 'tabular-nums' }}>
                  高 {p.growth.stemHeight.toFixed(2)} · 叶 {p.growth.leafCount} · 花 {p.growth.flowerOpen.toFixed(2)}
                </div>
              </div>
            </article>
          ))}
        </section>

        <p style={{ marginTop: 18, fontSize: 12, lineHeight: 1.9, color: '#82745e' }}>
          说明：同一天同步播种时，五株的阶段、叶数、花开度一致，只有茎斜（±5°）与花色/花盘（±5%）不同；错峰播种时差异来自
          <code>biologicalAgeDays</code>。画面是“引擎参数 → 变换层”的最小桥接，不是最终的器官级分层；叶片展开、花瓣开合、根系仍只在 3D Lab 中可见。
        </p>
      </div>
    </main>
  )
}
