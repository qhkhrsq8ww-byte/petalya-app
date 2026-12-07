'use client'

import { useMemo, useState } from 'react'
import styles from './demo.module.css'

type Species = 'sunflower' | 'daisy' | 'ginkgo' | 'rose'
type Posture = 'flourishing' | 'poised' | 'resting'
type Screen = 'welcome' | 'encounter' | 'choose' | 'connection' | 'garden' | 'archive' | 'settings'

const plants: Record<Species, { zh: string; en: string; latin: string; line: string; days: string }> = {
  sunflower: { zh: '向日葵', en: 'Sunflower', latin: 'Helianthus annuus', line: '一季的光，一生追随。', days: '35 / 85 days' },
  daisy: { zh: '雏菊', en: 'Cosmos', latin: 'Cosmos bipinnatus', line: '轻盈细碎，开满一整个秋天。', days: 'A season of flowers' },
  ginkgo: { zh: '银杏', en: 'Ginkgo', latin: 'Ginkgo biloba', line: '一年一轮，岁岁相见。', days: 'A turning of seasons' },
  rose: { zh: '玫瑰', en: 'Rose', latin: 'Rosa', line: '在柔软里，也有自己的力量。', days: 'A season of return' },
}
const stages = ['种子萌发','出土展叶','真叶生长','茎秆伸长','花蕾形成','盛放','结籽','成熟']
const postures: Record<Posture, { zh: string; en: string; note: string }> = {
  flourishing: { zh: '生机', en: 'Flourishing', note: '舒展向光，生命力正在丰盈。' },
  poised: { zh: '舒展', en: 'Poised', note: '安然生长，保持自己的节奏。' },
  resting: { zh: '静养', en: 'Resting', note: '慢下来，也是一种生命的状态。' },
}

export default function DemoPage() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [species, setSpecies] = useState<Species>('sunflower')
  const [posture, setPosture] = useState<Posture>('poised')
  const [stage, setStage] = useState(5)
  const [mode, setMode] = useState<'virtual'|'natural'>('virtual')
  const [connected, setConnected] = useState(false)
  const [started, setStarted] = useState(false)
  const [language, setLanguage] = useState<'zh'|'en'>('zh')
  const plant = plants[species]
  const t = (zh: string, en: string) => language === 'zh' ? zh : en
  const progress = useMemo(() => Math.round((stage + 1) / 8 * 100), [stage])

  return <main className={styles.app} lang={language}>
    <header className={styles.header}>
      <button className={styles.wordmark} onClick={() => setScreen('garden')} aria-label="Petalya home"><span className={styles.mark}>✳</span>PETALYA</button>
      <div className={styles.headerRight}>
        <span className={styles.headerNote}>{t('一个安静生长的地方','A quiet place to grow')}</span>
        <button className={styles.lang} onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}>{language === 'zh' ? 'EN' : '中文'}</button>
      </div>
    </header>

    {screen === 'welcome' && <section className={styles.intro}>
      <div className={styles.introCopy}>
        <p className={styles.kicker}>A SMALL SPACE FOR LIFE</p>
        <h1>{t('在这里，\n慢慢生长。','A place to\ngrow, gently.')}</h1>
        <p className={styles.lead}>{t('每一种生命，都有自己的时间。','Every living thing has its own time.')}</p>
        <button className={styles.primary} onClick={() => setScreen('encounter')}>{t('走进花园','Enter the garden')} <span>↗</span></button>
        <p className={styles.micro}>{t('不必赶路，也不必证明什么。','No need to hurry. Nothing to prove.')}</p>
      </div>
      <div className={styles.introArt}><BotanicalArt species="sunflower" stage={5} posture="poised" large/><span className={styles.artLatin}>HELIANTHUS ANNUUS · 01</span></div>
      <div className={styles.introFoot}><span>01 / 05</span><span>LOVE YOURSELF · LOVE OTHERS · LOVE LIFE</span></div>
    </section>}

    {screen === 'encounter' && <section className={styles.ritual}>
      <p className={styles.kicker}>A MOMENT OF STILLNESS</p>
      <div className={styles.ritualArt}><BotanicalArt species="sunflower" stage={0} posture="resting"/></div>
      <h1>{t('先坐一会儿。','Sit with it,\nfor a moment.')}</h1>
      <p className={styles.lead}>{t('不急着选择，也不急着开始。\n让心慢下来，看看此刻的自己。','No need to choose or begin just yet.\nLet the mind settle. Notice how you are.')}</p>
      <button className={styles.primary} onClick={() => setScreen('choose')}>{t('继续','Continue')} <span>→</span></button>
      <button className={styles.textButton} onClick={() => setScreen('welcome')}>{t('回到开始','Back')}</button>
    </section>}

    {screen === 'choose' && <section className={styles.choose}>
      <div className={styles.sectionIntro}><p className={styles.kicker}>CHOOSE A COMPANION</p><h1>{t('你想与谁，一起生长？','Who would you like\nto grow with?')}</h1><p className={styles.lead}>{t('每一种植物，都有自己的生命节奏。','Each plant follows its own rhythm.')}</p></div>
      <div className={styles.speciesGrid}>
        {(Object.keys(plants) as Species[]).map((id) => <button key={id} className={species === id ? styles.speciesCardActive : styles.speciesCard} onClick={() => setSpecies(id)}>
          <div className={styles.speciesArt}><BotanicalArt species={id} stage={id === 'sunflower' ? 5 : 3} posture="poised"/></div>
          <span className={styles.speciesName}>{plants[id].zh}</span><span className={styles.speciesEn}>{plants[id].en}</span><span className={styles.speciesLine}>{plants[id].line}</span>
          {species === id && <span className={styles.selected}>SELECTED</span>}
        </button>)}
      </div>
      <div className={styles.chooseBottom}><span>{plant.latin}</span><button className={styles.primary} onClick={() => setScreen('connection')}>{t('与它建立连接','Continue')} <span>→</span></button></div>
    </section>}

    {screen === 'connection' && <section className={styles.connection}>
      <div className={styles.connectionVisual}><div className={`${styles.orbit} ${styles.orbitOne}`}/><div className={`${styles.orbit} ${styles.orbitTwo}`}/><div className={styles.connectionPlant}><BotanicalArt species={species} stage={0} posture="resting"/></div><span className={styles.connectionDot}/></div>
      <div className={styles.connectionCopy}>
        <p className={styles.kicker}>A GENTLE CONNECTION</p>
        <h1>{t('让生命，\n彼此感知。','Let two lives\nfeel each other.')}</h1>
        <p className={styles.lead}>{t('如果你愿意，可以连接健康数据。植物的生长节奏会随你的身体状态轻轻变化。','If you wish, connect your health data. Your plant’s pace will gently respond to the rhythms of your body.')}</p>
        <div className={styles.privacy}><span>✧</span><p>{t('健康数据只用于调整植物的生长节奏。不会公开，也不会改变植物的生命周期。你可以随时撤回授权。','Health data only adjusts the plant’s pace. It is never public and never changes its natural lifecycle. You can disconnect at any time.')}</p></div>
        <button className={styles.primary} onClick={() => {setConnected(true);setStarted(true);setScreen('garden')}}>{t('模拟授权并继续','Connect & continue')} <span>→</span></button>
        <button className={styles.textButton} onClick={() => {setConnected(false);setStarted(true);setScreen('garden')}}>{t('暂不连接，直接开始','Not now, continue without connecting')}</button>
        <p className={styles.demoNotice}>{t('演示环境：此处为模拟授权，不会读取真实健康数据。','Demo mode: this is a simulated connection. No real health data is accessed.')}</p>
      </div>
    </section>}

    {screen === 'garden' && <section className={styles.garden}>
      <div className={styles.gardenHeading}><div><p className={styles.kicker}>YOUR LITTLE GARDEN · DAY 12</p><h1>{t('在这里，慢慢生长。','Growing, in its own time.')}</h1><p className={styles.lead}>{t('今天，也为自己留一点时间。','Leave a little time for yourself today.')}</p></div><button className={styles.plantBadge} onClick={() => setScreen('choose')}><span>✿</span><span>{plant.zh}<small>{plant.en} · No. 01</small></span><b>⌄</b></button></div>
      <div className={styles.gardenMain}>
        <div className={styles.plantScene}><div className={styles.sceneGlow}/><BotanicalArt species={species} stage={stage} posture={posture} large/><span className={styles.sceneCaption}>{plant.latin.toUpperCase()}</span><span className={styles.sceneDay}>DAY {mode === 'virtual' ? '12' : '29'}</span></div>
        <div className={styles.plantInfo}>
          <p className={styles.kicker}>A LIFE IN MOTION</p><h2>{plant.zh}<em> · {plant.en}</em></h2><p className={styles.plantLatin}>{plant.latin}</p>
          <div className={styles.statusLine}><span className={styles.statusDot}/>{postures[posture].zh}<small>{postures[posture].en}</small></div><p className={styles.statusNote}>{postures[posture].note}</p>
          <div className={styles.rule}/>
          <p className={styles.kicker}>{t('生长方式','GROWTH MODE')}</p>
          <div className={styles.modeSwitch}><button className={mode === 'virtual' ? styles.modeActive : ''} onClick={() => setMode('virtual')}>{t('虚拟生长','Virtual')}<small>35 days</small></button><button className={mode === 'natural' ? styles.modeActive : ''} onClick={() => setMode('natural')}>{t('真实周期','Natural')}<small>85 days</small></button></div>
          <p className={styles.modeNote}>{mode === 'virtual' ? t('更轻盈的时间旅程，把更多时光留给盛放。','A lighter passage of time, with more moments in bloom.') : t('从种子开始，完整经历一生。','From seed, through every stage of its life.')}</p>
          <div className={styles.rule}/>
          <div className={styles.progressHead}><span>{t('生命旅程','LIFECYCLE')}</span><span>{progress}%</span></div><div className={styles.progress}><span style={{width:progress+'%'}}/></div>
          <div className={styles.stageList}>{stages.map((name,i)=><button key={name} className={i === stage ? styles.stageCurrent : i < stage ? styles.stageDone : styles.stageFuture} onClick={() => setStage(i)}><i>{String(i+1).padStart(2,'0')}</i>{name}</button>)}</div>
          <div className={styles.posturePicker}><p className={styles.kicker}>{t('生命姿态预览','LIFE POSTURE PREVIEW')}</p><div>{(Object.keys(postures) as Posture[]).map(p=><button key={p} className={posture === p ? styles.postureActive : ''} onClick={() => setPosture(p)}><b>{p === 'flourishing' ? '✳' : p === 'poised' ? '◌' : '⌁'}</b><span>{postures[p].zh}<small>{postures[p].en}</small></span></button>)}</div><small className={styles.demoNotice}>{t('仅供体验状态变化，不代表真实健康评估。','Preview only; not a health assessment.')}</small></div>
        </div>
      </div>
      <div className={styles.gardenFooter}><button onClick={() => setScreen('archive')}>↗ {t('生命档案','Life archive')}</button><span>{connected ? t('健康数据已模拟连接','Health link simulated') : t('未连接健康数据','Health data not connected')}</span><button onClick={() => setScreen('settings')}>{t('设置与隐私','Settings & privacy')} →</button></div>
    </section>}

    {screen === 'archive' && <section className={styles.subpage}><p className={styles.kicker}>YOUR BOTANICAL JOURNAL</p><h1>{t('生命档案','Life archive')}</h1><p className={styles.lead}>{t('记录生命走过的时间，也收藏每一次变化。','A record of time, and every quiet change.')}</p><div className={styles.archiveCard}><div className={styles.archiveThumb}><BotanicalArt species={species} stage={stage} posture={posture}/></div><div><p className={styles.kicker}>NO. 01 · {plant.en.toUpperCase()}</p><h2>{plant.zh} · {stages[stage]}</h2><p>{t('开始于今天。每一次变化，都值得被温柔记住。','Begins today. Every change deserves to be remembered.')}</p><small>DAY 12 · {postures[posture].en.toUpperCase()}</small></div></div><button className={styles.primary} onClick={() => setScreen('garden')}>{t('回到花园','Back to garden')} →</button></section>}

    {screen === 'settings' && <section className={styles.subpage}><p className={styles.kicker}>YOUR PERSONAL SPACE</p><h1>{t('设置与隐私','Settings & privacy')}</h1><p className={styles.lead}>{t('连接由你决定，也始终由你掌握。','Your connections are always yours to control.')}</p><div className={styles.settingsList}><div><span>{t('健康数据连接','Health data connection')}</span><small>{connected ? t('演示连接已开启','Demo connection is on') : t('尚未连接','Not connected')}</small><button onClick={() => setConnected(!connected)}>{connected ? t('断开','Disconnect') : t('连接','Connect')}</button></div><div><span>{t('语言','Language')}</span><small>{language === 'zh' ? '简体中文' : 'English'}</small><button onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}>切换</button></div><div><span>Petalya</span><small>Love yourself · Love others · Love life</small><b>v0.1 demo</b></div></div><button className={styles.primary} onClick={() => setScreen('garden')}>{t('回到花园','Back to garden')} →</button></section>}

    <nav className={styles.bottomNav} aria-label="Main navigation">
      <button className={screen === 'garden' ? styles.navActive : ''} onClick={() => setScreen('garden')}><span>✿</span>{t('花园','Garden')}</button>
      <button className={screen === 'archive' ? styles.navActive : ''} onClick={() => setScreen('archive')}><span>⌑</span>{t('档案','Archive')}</button>
      <button className={screen === 'settings' ? styles.navActive : ''} onClick={() => setScreen('settings')}><span>◌</span>{t('我的','You')}</button>
    </nav>
    <footer className={styles.footer}>PETALYA <span>·</span> LOVE LIFE, IN ITS OWN TIME <span className={styles.version}>INTERACTIVE DEMO 0.1</span></footer>
  </main>
}

function BotanicalArt({ species, stage, posture, large = false }: { species: Species; stage: number; posture: Posture; large?: boolean }) {
  const colors: Record<Species,string> = { sunflower:'#d7a94c', daisy:'#eee5cc', ginkgo:'#a6ad70', rose:'#bb8580' }
  const petal = colors[species]
  const scale = stage < 2 ? .48 : stage < 4 ? .7 : 1
  const droop = posture === 'resting' ? 13 : posture === 'flourishing' ? -5 : 0
  if (species === 'sunflower' && stage === 5) {
    return <img
      className={`${large ? styles.botanicalLarge : styles.botanical} ${styles.sunflowerStateArt}`}
      src={`/art/sunflower/living-states/sunflower-06-${posture}.png`}
      alt={`Sunflower in ${postures[posture].en} posture`}
    />
  }
  return <svg className={large ? styles.botanicalLarge : styles.botanical} viewBox="0 0 360 520" role="img" aria-label={plants[species].en}>
    <defs><radialGradient id="disk"><stop stopColor="#694d32"/><stop offset=".65" stopColor="#8a6339"/><stop offset="1" stopColor="#b18a50"/></radialGradient><linearGradient id="leaf" x2="1" y2="1"><stop stopColor="#829477"/><stop offset="1" stopColor="#536d58"/></linearGradient><filter id="soft"><feGaussianBlur stdDeviation="12"/></filter></defs>
    <ellipse cx="180" cy="486" rx="82" ry="12" fill="#8e947d" opacity=".12" filter="url(#soft)"/>
    {stage > 0 && <path d={stage < 3 ? 'M180 470 Q178 415 182 360' : 'M180 470 Q168 370 181 270'} fill="none" stroke="#667e66" strokeWidth={stage < 3 ? 5 : 8} strokeLinecap="round"/>}
    {stage > 1 && <g fill="url(#leaf)" stroke="#536d58" strokeWidth="1.2"><path d="M179 405 Q112 350 77 374 Q95 428 179 405Z"/><path d="M180 367 Q235 306 285 328 Q272 383 180 367Z"/>{stage > 3 && <><path d="M179 325 Q116 274 91 295 Q107 350 179 325Z"/><path d="M181 300 Q235 242 270 265 Q258 316 181 300Z"/></>}</g>}
    {stage > 3 && <path d="M181 276 Q185 228 180 188" fill="none" stroke="#667e66" strokeWidth="7" strokeLinecap="round"/>}
    {stage > 4 && <g transform={`translate(180 ${188+droop})`}>
      {Array.from({length:species === 'ginkgo' ? 8 : 18},(_,i)=><ellipse key={i} cx="0" cy="-65" rx={species === 'rose' ? 10 : 8} ry={species === 'rose' ? 42 : 39} transform={`rotate(${i*360/(species === 'ginkgo' ? 8 : 18)})`} fill={petal} opacity=".9" stroke="#b98c50" strokeWidth=".7"/>)}
      {species === 'rose' && <g fill="none" stroke="#a86f70" strokeWidth="5"><path d="M-28 -48 Q-4 -95 25 -52 Q45 -15 0 -9 Q-35 -12 -16 -52 Q2 -72 17 -45"/></g>}
      {species === 'ginkgo' && <path d="M0 -30 Q-55 -72 -48 -112 Q0 -125 48 -112 Q55 -72 0 -30Z" fill="#9da66b" stroke="#77885f"/>}
      {species !== 'ginkgo' && <circle r="35" fill="url(#disk)"/>}
      {species === 'daisy' && <circle r="17" fill="#d4a64e"/>}
      {species === 'sunflower' && <g fill="#e0bd75" opacity=".8">{Array.from({length:30},(_,i)=><circle key={i} cx={Math.cos(i*2.4)*Math.sqrt(i)*5} cy={Math.sin(i*2.4)*Math.sqrt(i)*5} r="1.7"/>)}</g>}
    </g>}
    {stage <= 4 && <g transform="translate(180 188)"><path d="M0 0 Q-36 -25 -18 -65 Q0 -92 18 -65 Q36 -25 0 0Z" fill={petal} opacity=".9" stroke="#b98c50"/><path d="M0 -3 Q0 -35 0 -72" stroke="#8b7449" fill="none"/></g>}
    <path d="M90 478 Q180 469 270 478" fill="none" stroke="#c5bba4" strokeWidth="1.5"/>
    <g opacity=".45" fill="#c6b88e"><circle cx="95" cy="462" r="2"/><circle cx="262" cy="454" r="2"/><circle cx="119" cy="445" r="1.5"/></g>
  </svg>
}
