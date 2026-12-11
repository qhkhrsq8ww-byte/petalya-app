import { useEffect, useRef, useState } from 'react'
import { BOUNDS, CYCLE_DAYS } from '../lifecycle'
import { useLight } from '../daylight'
import { useT } from '../i18n'
import { POSTURES } from '../postures'
import { Air, CrossFadePlant, InkButton, Mist, PlantStage, Vignette, Wall } from '../Scene'
import { artFor, SPECIES, type Species } from '../species'
import { useStore, type Mode, type OnboardingStep } from '../store'
import { Icon, IconButton, PaperGround, PageHead, Row, Section, Toggle } from '../ui'
import { HEALTH_TYPES, HealthPromises, LangSwitch, ModeChoice, VerticalTitle } from './common'

export function Onboarding() {
  const { s } = useStore()
  const screens: Record<OnboardingStep, () => React.JSX.Element> = { brand: Brand, seed: Seed, rhythm: Rhythm, link: Link, growth: Growth, meet: Meet }
  const Screen = screens[s.step]
  return (
    <div key={s.step} className="absolute inset-0 [container-type:size]" data-active-screen="" style={{ animation: 'pt-fade-in 1.1s ease both' }}>
      <Screen />
    </div>
  )
}

function Back({ to }: { to: OnboardingStep }) {
  const { a } = useStore()
  const { t } = useT()
  return (
    <div className="absolute left-[22px] top-[max(52px,6.2cqh)] z-10">
      <IconButton label={t('返回', 'Back')} onClick={() => a.step(to)} className="-ml-2">
        <Icon.back />
      </IconButton>
    </div>
  )
}

/* ——— 1 · brand ——— */

function Brand() {
  const { a } = useStore()
  const { t } = useT()
  const d = useLight()
  return (
    <PlantStage
      art={SPECIES.sunflower.art}
      daylight={d}
      posture="poised"
      mist={52}
      plantClass="@max-[560px]:origin-[50%_100%] @max-[560px]:translate-x-[7cqh] @max-[560px]:translate-y-[6cqh] @max-[560px]:scale-[0.72]"
    >
      <LangSwitch className="pt-arrive-late absolute right-[22px] top-[max(52px,6.2cqh)]" />
      <div className="pt-arrive-late absolute left-8 top-[max(96px,11.5cqh)]">
        <p className="mb-3 text-[11px] font-light tracking-[0.24em] text-ink-faint">{t('认识花时', 'About Petalya')}</p>
        <p className="font-latin text-[42px] italic leading-none tracking-[0.01em] text-ink">{t('花时 · Petalya', 'Petalya')}</p>
        <p className="mt-4 text-[13px] font-light tracking-[0.32em] text-ink-soft [:lang(en)_&]:tracking-[0.06em]">
          {t('万物有时', 'All things in their season')}
        </p>
        <p className="mt-2 font-latin text-[11px] italic tracking-[0.12em] text-ink-faint">
          Your Life. Your Bloom.
        </p>
        <p className="mt-5 max-w-[270px] text-[12px] font-light leading-[1.9] tracking-[0.04em] text-ink-soft @max-[560px]:max-w-[58cqw]">
          {t('选一株喜欢的植物，让它陪你经历自己的生长。接入健康数据后，植物会以不同姿态映照你近期的身心状态。无需浇水、施肥或打卡，偶尔来看看它就好。', 'Choose a plant you love and let it accompany your days. If you connect health data, its posture will reflect patterns in your recent well-being. No watering, feeding or check-ins — simply visit from time to time.')}
        </p>
      </div>
      <div className="pt-arrive-late absolute bottom-[max(44px,5.4cqh)] left-8 right-8">
        <dl className="mb-9 space-y-3 text-[12.5px] font-light tracking-[0.08em] text-ink-soft [:lang(en)_&]:tracking-normal">
          <div className="flex gap-4">
            <dt className="w-[4.5em] shrink-0 text-ink">{t('花园', 'Garden')}</dt>
            <dd>{t('养花，照见自己', 'Tend a plant, see yourself')}</dd>
          </div>
          <div className="flex gap-4">
            <dt className="w-[4.5em] shrink-0 text-ink">{t('窗台', 'Windowsill')}</dt>
            <dd>{t('赠花，安静关心', 'Gift a plant, care quietly')}</dd>
          </div>
        </dl>
        <div className="flex items-end justify-between">
          <InkButton onClick={() => a.step('seed')}>{t('继续', 'Continue')}</InkButton>
          <button type="button" onClick={() => a.reset('returning')} className="pb-3 text-[11.5px] font-light tracking-[0.2em] text-ink-faint transition duration-700 hover:text-ink-soft [:lang(en)_&]:tracking-[0.04em]">
            {t('已有花园', 'I have a garden')}
          </button>
        </div>
      </div>
    </PlantStage>
  )
}

/* ——— 2 · the seed (V1.1: sunflower only) ——— */

function Seed() {
  const { a } = useStore()
  const { t, zh } = useT()
  const d = useLight()
  const sp = SPECIES.sunflower
  return (
    <PlantStage art={sp.art} daylight={d} posture="poised" scale={0.8} dy={12} mist={50} arrive={false}>
      <Back to="brand" />
      <p className="pointer-events-none absolute right-8 top-[max(64px,7.6cqh)] text-[10px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('图为盛放', 'Pictured: Blooming')}</p>
      <div className="pointer-events-none absolute left-8 right-8 top-[max(108px,12.8cqh)]">
        <h1 className="text-[22px] font-light tracking-[0.24em] text-ink [:lang(en)_&]:tracking-[0.01em]">{t('选择你的本命植物', 'Choose your plant')}</h1>
        <p className="mt-2 text-[12px] font-light tracking-[0.12em] text-ink-soft [:lang(en)_&]:tracking-normal">{t('选择一株你喜欢的植物，它会陪伴你的日常。', 'Choose a plant you love to accompany your days.')}</p>
      </div>
      <div className="absolute bottom-[max(40px,4.8cqh)] left-8 right-8">
        <p className="flex items-baseline gap-3">
          <span className={`text-ink ${zh ? 'text-[26px] font-light tracking-[0.3em]' : 'font-latin text-[30px] italic'}`}>{t(sp.name)}</span>
          <span className="font-latin text-[14px] italic text-ink-faint">{sp.latin}</span>
        </p>
        <p className="mt-2 text-[13px] font-light tracking-[0.06em] text-ink-soft">{t(sp.intro)}</p>
        <p className="mt-1 text-[11px] font-light leading-[1.8] tracking-[0.1em] text-ink-faint [:lang(en)_&]:tracking-[0.02em]">{sp.stages.map((x) => t(x.name)).join(' · ')}</p>
        <div className="mt-6">
          <InkButton onClick={() => a.step('rhythm')}>{t('选择这株植物', 'Choose this plant')}</InkButton>
        </div>
      </div>
    </PlantStage>
  )
}

/* ——— 3 · life rhythm (postures, felt) ——— */

function Rhythm() {
  const { s, a } = useStore()
  const { t, zh } = useT()
  const d = useLight()
  const sp = SPECIES.sunflower
  const [i, setI] = useState(() => { const saved = POSTURES.findIndex((x) => x.id === s.draft.posture); return saved >= 0 ? saved : 1 })
  const p = POSTURES[i]
  const previewArt = artFor(sp, 5, p.id) ?? sp.art
  const f = previewArt.frame
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Wall daylight={d} breath={{ duration: p.breath, high: p.glow }} position="10% 20%" />
      <div className="pt-arrive absolute inset-0">
        <CrossFadePlant art={previewArt} daylight={d} h={f.h * 1.45} x={`calc(50cqw + ${f.dx * 2 + 4}cqh)`} y={78} tilt={p.tilt} glow={p.light} swayDuration={p.breath * 1.8} />
      </div>
      <Mist height={18} strength={0.55} />
      <Air daylight={d} />
      <Vignette />
      <Back to="seed" />
      <p className="pointer-events-none absolute right-8 top-[max(64px,7.6cqh)] text-[10px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('图为盛放 · 姿态预览', 'Pictured: Blooming · posture preview')}</p>

      <div className="pt-arrive-late absolute left-8 right-8 top-[max(112px,13.4cqh)]">
        <h1 className="text-[28px] font-light leading-none tracking-[0.24em] text-ink [:lang(en)_&]:tracking-[0.01em]">{t('三种姿态', 'Three postures')}</h1>
        <p className="mt-[max(24px,3.2cqh)] text-[15px] font-light leading-[2.1] tracking-[0.06em] text-ink [:lang(en)_&]:tracking-normal">
          {t('同一株植物，会随着近期身心状态呈现不同姿态。', 'The same plant takes on different postures as your recent well-being changes.')}
        </p>
        <p className="mt-2 text-[12.5px] font-light tracking-[0.14em] text-ink-soft [:lang(en)_&]:tracking-normal">
          {t('生机代表较为充盈，舒展代表相对平稳，静养代表需要休息。姿态只作日常映照，不是健康评价。', 'Flourishing suggests fullness, poised suggests steadiness, and resting suggests a need for recovery. These are reflections, not health assessments.')}
        </p>
        <p className="mt-3 max-w-[88%] text-[12px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint">{t('连接健康数据后，花时会参考连续多日的睡眠、活动和心率变化，调整植物的生长节奏与姿态。它不会显示健康分数，也不会作出诊断。', 'When connected, Petalya looks at sleep, activity and heart-rate patterns across several days to shape the plant’s growth pace and posture. It does not show health scores or make diagnoses.')}</p>

        <div className="mt-[max(30px,4.2cqh)] flex gap-7" role="radiogroup" aria-label={t('三种植物姿态', 'Three plant postures')}>
          {POSTURES.map((x, k) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={k === i}
              onClick={() => { setI(k); a.draft({ posture: POSTURES[k].id }) }}
              className={`relative py-1 text-[14px] font-light tracking-[0.22em] transition-colors duration-1000 [:lang(en)_&]:tracking-[0.02em] ${
                k === i ? 'text-umber' : 'text-ink-faint hover:text-ink-soft'
              }`}
            >
              <span
                aria-hidden
                className="absolute left-1/2 top-1/2 h-9 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-[1400ms]"
                style={{ background: 'radial-gradient(closest-side, rgba(236,196,120,.55), rgba(236,196,120,0))', opacity: k === i ? 1 : 0 }}
              />
              <span className="relative">{t(x.name, x.en)}</span>
            </button>
          ))}
        </div>
        <p key={p.id} className="mt-3 flex flex-wrap items-baseline gap-x-3 text-[12.5px] font-light tracking-[0.1em] text-ink-soft [:lang(en)_&]:tracking-normal" style={{ animation: 'pt-fade-in 1.6s ease both' }}>
          {t(p.line, p.lineEn)}
          {zh && <span className="font-latin text-[13px] italic tracking-[0.04em] text-ink-faint">{p.en}</span>}
        </p>

        <div className="mt-[max(34px,4.8cqh)] flex flex-col items-start gap-3">
          <InkButton onClick={() => a.step('link')}>{t('接入健康数据', 'Connect health data')}</InkButton>
          <button type="button" onClick={() => a.step('growth')} className="py-1 text-[12.5px] font-light tracking-[0.28em] text-ink-faint transition duration-700 hover:text-ink-soft [:lang(en)_&]:tracking-[0.04em]">
            {t('稍后再说', 'Not now')}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ——— 4 · link (explicit, skippable consent) ——— */

function Link() {
  const { s, a } = useStore()
  const { t } = useT()
  const anyType = Object.values(s.health.types).some(Boolean)
  return (
    <PaperGround>
      <PageHead title={t('接入健康数据', 'Connect health data')} sub={t('让植物的生长与姿态，呈现你日常身心状态的变化。', 'Let your plant’s growth and posture reflect changes in your everyday mind and body.')} onBack={() => a.step('rhythm')} />
      <Section title={t('可用于映照的健康数据', 'Health data used as a reflection')} className="mt-8">
        <p className="mb-3 text-[13.5px] font-light leading-[2] tracking-[0.04em] text-ink-soft">
          {t('正式接入时，你可以选择授权步数、睡眠和心率数据。花时会参考这些数据，呈现近期身心状态的变化。当前演示不会读取真实记录。', 'In the full version, you can choose to allow access to steps, sleep and heart-rate data. Petalya will use these patterns to reflect changes in your recent well-being. This demo does not read real records.')}
        </p>
        {HEALTH_TYPES.map((h) => (
          <Row key={h.id} label={t(h.name)} hint={t(h.hint)} right={<Toggle label={t(h.name)} on={s.health.types[h.id]} onChange={(v) => a.setHealthType(h.id, v)} />} />
        ))}
      </Section>
      <Section title={t('植物如何变化', 'How the plant changes')} className="mt-8">
        {POSTURES.map((x) => (
          <Row key={x.id} label={t(x.name, x.en)} hint={t(x.line, x.lineEn)} />
        ))}
      </Section>
      <Section title={t('花时如何判断', 'How Petalya interprets the data')} className="mt-8">
        <p className="text-[13px] font-light leading-[1.95] tracking-[0.04em] text-ink-soft">
          {t('花时会结合连续多日的睡眠、活动和心率变化，并与你自己的近期状态比较，再影响植物的生长速度和姿态。短暂的一天波动不会直接改变植物。', 'Petalya looks at sleep, activity and heart-rate patterns over several days and compares them with your own recent patterns. These trends influence the plant’s growth pace and posture; a single unusual day will not change it on its own.')}
        </p>
        <p className="mt-2 text-[12px] font-light leading-[1.85] tracking-[0.04em] text-ink-faint">
          {t('不以单日波动判断状态，也不为健康打分。', 'A single day never determines your state, and no health score is given.')}
        </p>
      </Section>
      <Section title={t('演示数据说明', 'Demo data')} className="mt-6">
        <p className="text-[11.5px] font-light leading-[1.85] tracking-[0.04em] text-umber">
          {t('当前版本为交互演示，使用模拟健康数据展示植物变化；不会连接 Apple 健康，也不会读取真实健康记录。', 'This interactive demo uses simulated health data to show how the plant may change. It does not connect to Apple Health or read real health records.')}
        </p>
      </Section>
      <Section title={t('隐私承诺', 'Privacy promise')} className="mt-7">
        <HealthPromises />
      </Section>
      <div className="mt-auto flex items-end justify-between px-8 pb-[max(40px,4.8cqh)] pt-10">
        <InkButton
          disabled={!anyType}
          onClick={() => {
            a.connectHealth()
            a.step('growth')
          }}
        >
          {t('使用模拟数据继续', 'Continue with demo data')}
        </InkButton>
        <button type="button" onClick={() => a.step('growth')} className="pb-3 text-[12.5px] font-light tracking-[0.28em] text-ink-faint transition duration-700 hover:text-ink-soft [:lang(en)_&]:tracking-[0.04em]">
          {t('暂不连接', 'Not now')}
        </button>
      </div>
    </PaperGround>
  )
}

/* ——— 5 · growth rhythm (mode, per species) ——— */

const LOOP_MS = 14000

/** The eight stages laid along one life, in each mode's true proportions. */
function Growth() {
  const { s, a } = useStore()
  const { t } = useT()
  const d = useLight()
  const sp = SPECIES.sunflower
  const posture = s.draft.posture ?? 'poised'
  const [mode, setMode] = useState<Mode | null>(s.draft.mode)
  const [p, setP] = useState(0)
  const raf = useRef(0)

  useEffect(() => {
    if (!mode || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setP(0)
    const start = performance.now()
    let last = 0
    const tick = (now: number) => {
      if (now - last > 80) {
        last = now
        setP(((now - start) % LOOP_MS) / LOOP_MS)
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [mode])

  const bounds = mode ? BOUNDS[mode] : BOUNDS.natural
  const stage = Math.min(sp.stages.length - 1, bounds.reduce((acc, b, i) => (p >= b ? i : acc), 0))
  const stageArt = artFor(sp, stage, posture) ?? sp.art
  const postureLabel = POSTURES.find((x) => x.id === posture)!
  const day = mode ? Math.min(CYCLE_DAYS[mode], Math.floor(p * CYCLE_DAYS[mode]) + 1) : 0

  return (
    <div className="absolute inset-0 overflow-hidden">
      <Wall daylight={d} position="40% 35%" />
      <CrossFadePlant duration={700} art={stageArt} daylight={d} h={52} x={`calc(50cqw + ${stageArt.frame.dx}cqh)`} y={21} swayDuration={postureLabel.breath * 1.8} tilt={postureLabel.tilt} glow={postureLabel.light} />
      <Mist height={56} strength={0.9} />
      <Air daylight={d} />
      <Vignette />
      <Back to={s.health.connected ? 'link' : 'rhythm'} />
      <p className="pointer-events-none absolute right-8 top-[max(108px,12.8cqh)] text-[10px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t(postureLabel.name, postureLabel.en)} · {t('八阶段演示', 'Eight-stage preview')}</p>

      <div className="pt-arrive-late absolute left-8 top-[max(112px,13.4cqh)]">
        <VerticalTitle name={t('选择生长模式', 'Choose a growth mode')} lines={[t(sp.name)]} />
      </div>

      <div className="pt-arrive-late absolute left-[22px] right-[22px] top-[58cqh]">
        <div className="relative flex h-[7px] gap-[2px]" aria-hidden>
          {bounds.map((b, i) => {
            const w = (bounds[i + 1] ?? 1) - b
            return <span key={i} className={`h-full rounded-[1px] transition-all duration-700 ${mode && i === stage ? 'bg-umber/70' : i === 5 ? 'bg-ochre/35' : 'bg-ink/12'}`} style={{ width: `${w * 100}%` }} />
          })}
          {mode && <span className="absolute -top-[3px] h-[13px] w-px bg-ink/60" style={{ left: `${p * 100}%` }} />}
        </div>
        <div className="mt-3 flex items-baseline justify-between px-1 text-[11px] font-light tracking-[0.16em] text-ink-soft [:lang(en)_&]:tracking-[0.02em]">
          {mode ? (
            <>
              <span className="text-umber">
                {t(`${stage + 1} · ${sp.stages[stage].name.zh}`, `${stage + 1} · ${sp.stages[stage].name.en}`)}
              </span>
              <span className="text-ink-faint">{t(`第 ${day} 日 / ${CYCLE_DAYS[mode]} 日`, `Day ${day} of ${CYCLE_DAYS[mode]}`)}</span>
            </>
          ) : (
            <span className="text-ink-faint">{t('八个阶段 · 轻触其一，看它如何度过一生', 'Eight stages · touch a mode to see its life unfold')}</span>
          )}
        </div>
      </div>

      <div className="pt-arrive-late absolute left-8 right-8 top-[70cqh]">
        <ModeChoice species={sp} value={mode} onChange={setMode} />
      </div>

      <div className="pt-arrive-late absolute bottom-[max(30px,3.6cqh)] right-8">
        <InkButton
          disabled={!mode}
          onClick={() => {
            a.draft({ mode, posture })
            a.step('meet')
          }}
        >
          {t('继续', 'Continue')}
        </InkButton>
      </div>
    </div>
  )
}

/* ——— 6 · meet ——— */

function Meet() {
  const { a } = useStore()
  const { t } = useT()
  const d = useLight()
  const sp: Species = SPECIES.sunflower
  return (
    <PlantStage art={sp.art} daylight={d} posture="poised" mist={44}>
      <Back to="growth" />
      <p className="pointer-events-none absolute right-8 top-[max(64px,7.6cqh)] text-right text-[10px] font-light leading-[1.8] tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">
        {t('图为盛放', 'Pictured: Blooming')}
        <br />
        {t('它将从种子萌发开始', 'It begins at Germination')}
      </p>
      <div className="pt-arrive-late absolute left-8 top-[max(112px,13.4cqh)]">
        <VerticalTitle name={t(sp.name)} lines={[t('初次相遇', 'First encounter')]} />
      </div>
      <div className="pt-arrive-late absolute bottom-[max(40px,4.8cqh)] left-8 right-8">
        <p className="text-[19px] font-light tracking-[0.2em] text-ink [:lang(en)_&]:tracking-[0.01em]">{t(`你好，${sp.name.zh}。`, `Hello, ${sp.name.en.toLowerCase()}.`)}</p>
        <p className="text-[13px] font-light leading-[1.9] tracking-[0.06em] text-ink-soft">{t('从现在开始，它将伴随你的日常，缓缓经历自己的生长。去花园看看它吧。', 'From now on, it will accompany your days, growing at its own gentle pace. Visit it in your garden.')}</p>
        <div className="mt-7">
          <InkButton onClick={a.finishOnboarding}>{t('进入花园', 'Enter the garden')}</InkButton>
        </div>
      </div>
    </PlantStage>
  )
}
