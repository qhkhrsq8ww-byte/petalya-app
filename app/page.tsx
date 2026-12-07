'use client'

import { useMemo, useState } from 'react'
import { Archive, ChevronDown, CircleUserRound, Flower2, Heart, Leaf, Settings2, Sprout, Sun, Users } from 'lucide-react'
import { DEFAULT_POSTURE, PLANT_POSTURES, SUNFLOWER_VISUAL_STAGES, type PlantPosture, type SunflowerVisualStage } from '@/lib/product-contract'

const stageLabels: Record<SunflowerVisualStage, string> = {
  germination: '萌芽',
  emergence: '出土',
  'leaf-development': '展叶',
  'stem-elongation': '茎伸长',
  'bud-formation': '花蕾形成',
  blooming: '盛放',
  'seed-development': '结籽',
  maturation: '成熟',
}

const postureLabels: Record<PlantPosture, { zh: string; en: string; note: string }> = {
  flourishing: { zh: '生机', en: 'Flourishing', note: '舒展向光，生命力正在丰盈' },
  poised: { zh: '舒展', en: 'Poised', note: '安然生长，保持自己的节奏' },
  resting: { zh: '静养', en: 'Resting', note: '慢下来，也是一种生命的状态' },
}

const navItems = [
  { id: 'garden', label: '花园', en: 'Garden', icon: Flower2 },
  { id: 'archive', label: '档案', en: 'Archive', icon: Archive },
  { id: 'friends', label: '朋友', en: 'Friends', icon: Users },
  { id: 'profile', label: '我的', en: 'You', icon: CircleUserRound },
] as const

type Section = (typeof navItems)[number]['id']

export default function Home() {
  const [section, setSection] = useState<Section>('garden')
  const [posture, setPosture] = useState<PlantPosture>(DEFAULT_POSTURE)
  const [stage, setStage] = useState<SunflowerVisualStage>('blooming')
  const [showStagePicker, setShowStagePicker] = useState(false)
  const [artworkMissing, setArtworkMissing] = useState(false)

  const stageIndex = useMemo(() => SUNFLOWER_VISUAL_STAGES.indexOf(stage), [stage])
  const currentPosture = postureLabels[posture]
  const postureArtwork: Record<PlantPosture, string> = {
    flourishing: '/art/sunflower/living-states/sunflower-06-flourishing.png',
    poised: '/art/sunflower/living-states/sunflower-06-poised.png',
    resting: '/art/sunflower/living-states/sunflower-06-resting.png',
  }

  return (
    <main className="app-frame">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setSection('garden')} aria-label="Petalya Garden">
          <span className="brand-mark"><Leaf size={17} strokeWidth={1.4} /></span>
          <span>PETALYA</span>
        </a>
        <div className="topbar-right">
          <span className="season-label"><Sun size={14} strokeWidth={1.4} /> A LITTLE MORE PRESENT</span>
          <button className="icon-button" aria-label="设置" onClick={() => setSection('profile')}><Settings2 size={18} /></button>
        </div>
      </header>

      <div className="main-layout">
        <aside className="side-nav" aria-label="主导航">
          <div className="side-nav-label">YOUR SPACE</div>
          {navItems.map(({ id, label, en, icon: Icon }) => (
            <button key={id} className={section === id ? 'side-link active' : 'side-link'} onClick={() => setSection(id)}>
              <Icon size={17} strokeWidth={1.5} />
              <span><strong>{label}</strong><small>{en}</small></span>
            </button>
          ))}
          <div className="side-note"><span className="tiny-dot" /> A quiet place to grow</div>
        </aside>

        <section className="content-area">
          {section === 'garden' && (
            <>
              <div className="welcome-row">
                <div>
                  <p className="eyebrow">MONDAY, DECEMBER 7</p>
                  <h1>在这里，慢慢生长。</h1>
                  <p className="subheading">每一种生命，都有自己的时间。</p>
                </div>
                <button className="plant-switch" onClick={() => setShowStagePicker(!showStagePicker)}>
                  <span className="plant-switch-icon"><Sprout size={17} /></span>
                  <span><strong>我的向日葵</strong><small>Sunflower · No. 01</small></span>
                  <ChevronDown size={15} className={showStagePicker ? 'chevron open' : 'chevron'} />
                </button>
              </div>

              {showStagePicker && (
                <div className="stage-popover">
                  <p className="eyebrow">LIFECYCLE PREVIEW</p>
                  <div className="stage-options">
                    {SUNFLOWER_VISUAL_STAGES.map((item, index) => (
                      <button key={item} className={stage === item ? 'stage-option selected' : 'stage-option'} onClick={() => { setStage(item); setShowStagePicker(false) }}>
                        <span>{String(index + 1).padStart(2, '0')}</span>{stageLabels[item]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="garden-card">
                <div className="garden-card-top">
                  <div><span className="status-kicker">A MOMENT IN YOUR GARDEN</span><span className="live-dot" /></div>
                  <span className="day-count">STAGE {String(stageIndex + 1).padStart(2, '0')} <i>/ 08</i></span>
                </div>
                <div className="artwork-stage" aria-label={`向日葵生命状态：${currentPosture.en}`}>
                  <img
                    key={posture}
                    className="sunflower-artwork"
                    src={postureArtwork[posture]}
                    alt={`Sunflower 06 · ${currentPosture.en}`}
                    onError={() => setArtworkMissing(true)}
                    hidden={artworkMissing}
                  />
                  {artworkMissing && <div className="artwork-pending"><Flower2 size={28} strokeWidth={1} /><span>BOTANICAL ARTWORK</span><small>正式透明素材待入库</small></div>}
                  <span className="artwork-caption">HELIANTHUS ANNUUS</span>
                </div>
                <div className="garden-card-bottom">
                  <div>
                    <span className="status-label">{currentPosture.zh} <i>·</i> {currentPosture.en}</span>
                    <p>{currentPosture.note}</p>
                  </div>
                  <button className="quiet-action" onClick={() => setSection('archive')}>植物档案 <span>↗</span></button>
                </div>
              </div>

              <div className="garden-lower">
                <div className="posture-panel">
                  <div className="section-heading">
                    <div><p className="eyebrow">LIFE POSTURE</p><h2>此刻的生命状态</h2></div>
                    <span className="preview-tag">PREVIEW</span>
                  </div>
                  <div className="posture-options">
                    {PLANT_POSTURES.map((item) => (
                      <button key={item} onClick={() => { setPosture(item); setArtworkMissing(false) }} className={posture === item ? `posture-option ${item} chosen` : `posture-option ${item}`}>
                        <span className="posture-symbol">{item === 'flourishing' ? '✳' : item === 'poised' ? '◌' : '⌁'}</span>
                        <span><strong>{postureLabels[item].zh}</strong><small>{postureLabels[item].en}</small></span>
                        {posture === item && <span className="selected-mark">✓</span>}
                      </button>
                    ))}
                  </div>
                  <p className="preview-caption">仅用于开发预览，不代表真实健康数据判定。</p>
                </div>
                <div className="time-panel">
                  <p className="eyebrow">GROWING IN ITS OWN TIME</p>
                  <h2>生长，不必赶时间。</h2>
                  <p>向日葵的旅程，正在第 {stageIndex + 1} 个视觉阶段。</p>
                  <div className="timeline-track">
                    {SUNFLOWER_VISUAL_STAGES.map((item, index) => <button key={item} title={stageLabels[item]} onClick={() => setStage(item)} className={index <= stageIndex ? 'timeline-step passed' : 'timeline-step'}><span /></button>)}
                  </div>
                  <div className="timeline-labels"><span>萌芽</span><span>盛放</span><span>成熟</span></div>
                  <button className="text-link" onClick={() => setSection('archive')}>回望生长记录 <span>→</span></button>
                </div>
              </div>
            </>
          )}

          {section === 'archive' && (
            <section className="simple-page">
              <p className="eyebrow">YOUR BOTANICAL JOURNAL</p><h1>植物档案</h1>
              <p className="subheading">记录生命走过的时间，也收藏每一次变化。</p>
              <div className="empty-journal"><Archive size={26} strokeWidth={1.2} /><h2>生长记录将在这里慢慢展开</h2><p>当植物与时间建立联系，这里会留下它的阶段、姿态与重要时刻。</p></div>
            </section>
          )}

          {section === 'friends' && (
            <section className="simple-page">
              <p className="eyebrow">GROWING TOGETHER</p><h1>朋友的花园</h1>
              <p className="subheading">在彼此的生命里，留一处温柔的空间。</p>
              <div className="empty-journal"><Heart size={26} strokeWidth={1.2} /><h2>让连接自然发生</h2><p>你可以在这里看见朋友的植物，不比较生长，也不打扰彼此。</p></div>
            </section>
          )}

          {section === 'profile' && (
            <section className="simple-page">
              <p className="eyebrow">YOUR PERSONAL SPACE</p><h1>我的空间</h1>
              <p className="subheading">照顾好自己，也允许生命有自己的节奏。</p>
              <div className="profile-list">
                <div><span>个人资料</span><small>姓名与基础设置</small><b>→</b></div>
                <div><span>健康数据连接</span><small>由你决定是否建立连接</small><b>→</b></div>
                <div><span>隐私与权限</span><small>随时查看和管理授权</small><b>→</b></div>
                <div><span>关于 Petalya</span><small>爱己 · 爱人 · 爱生命</small><b>→</b></div>
              </div>
            </section>
          )}
        </section>
      </div>

      <nav className="mobile-nav" aria-label="移动端主导航">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} className={section === id ? 'mobile-link active' : 'mobile-link'} onClick={() => setSection(id)}>
            <Icon size={19} strokeWidth={1.5} /><span>{label}</span>
          </button>
        ))}
      </nav>
      <footer className="app-footer"><span>© PETALYA</span><span>LOVE LIFE, IN EVERY FORM.</span></footer>
    </main>
  )
}
