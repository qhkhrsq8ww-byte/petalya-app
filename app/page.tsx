'use client'

import { useState } from 'react'
import {
  Archive, ChevronDown, CircleUserRound, Flower2, Heart, Leaf,
  Settings2, Sprout, Users, Wind, X,
} from 'lucide-react'
import {
  DEFAULT_POSTURE, PLANT_POSTURES, SUNFLOWER_VISUAL_STAGES,
  type PlantPosture, type SunflowerVisualStage,
} from '@/lib/product-contract'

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
  { id: 'window', label: '窗台', en: 'Windowsill', icon: Users },
  { id: 'archive', label: '档案', en: 'Archive', icon: Archive },
  { id: 'profile', label: '我的', en: 'You', icon: CircleUserRound },
] as const

type Section = (typeof navItems)[number]['id']

export default function Home() {
  const [section, setSection] = useState<Section>('garden')
  const [posture, setPosture] = useState<PlantPosture>(DEFAULT_POSTURE)
  const [stage, setStage] = useState<SunflowerVisualStage>('blooming')
  const [showStagePicker, setShowStagePicker] = useState(false)
  const [showQuietMoment, setShowQuietMoment] = useState(false)
  const [artworkMissing, setArtworkMissing] = useState(false)

  const stageIndex = SUNFLOWER_VISUAL_STAGES.indexOf(stage)
  const currentPosture = postureLabels[posture]
  const postureArtwork: Record<PlantPosture, string> = {
    flourishing: '/art/sunflower/living-states/sunflower-06-flourishing.png',
    poised: '/art/sunflower/living-states/sunflower-06-poised.png',
    resting: '/art/sunflower/living-states/sunflower-06-resting.png',
  }

  const navigate = (next: Section) => {
    setSection(next)
    setShowStagePicker(false)
  }

  return (
    <main className="app-frame">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('garden')} aria-label="Petalya 花园">
          <span className="brand-mark"><Leaf size={17} strokeWidth={1.4} /></span>
          <span className="brand-copy"><strong>PETALYA</strong><small>万物有时</small></span>
        </button>
        <div className="topbar-right">
          <span className="season-label">YOUR LIFE. YOUR BLOOM.</span>
          <button className="icon-button" aria-label="设置" onClick={() => navigate('profile')}><Settings2 size={18} /></button>
        </div>
      </header>

      <div className="main-layout">
        <aside className="side-nav" aria-label="主导航">
          <div className="side-nav-label">YOUR SPACE</div>
          {navItems.map(({ id, label, en, icon: Icon }) => (
            <button key={id} className={section === id ? 'side-link active' : 'side-link'} onClick={() => navigate(id)}>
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
                  <p className="eyebrow">A QUIET BOTANICAL GARDEN</p>
                  <h1>在这里，慢慢生长。</h1>
                  <p className="subheading">每一种生命，都有自己的时间。</p>
                </div>
                <button
                  className="plant-switch"
                  aria-expanded={showStagePicker}
                  onClick={() => setShowStagePicker(!showStagePicker)}
                >
                  <span className="plant-switch-icon"><Sprout size={17} /></span>
                  <span><strong>向日葵的旅程</strong><small>Sunflower · 8 moments</small></span>
                  <ChevronDown size={15} className={showStagePicker ? 'chevron open' : 'chevron'} />
                </button>
              </div>

              {showStagePicker && (
                <div className="stage-popover">
                  <p className="eyebrow">A SUNFLOWER THROUGH TIME</p>
                  <p className="stage-intro">从一粒种子开始，沿着它自己的节律生长。</p>
                  <div className="stage-options">
                    {SUNFLOWER_VISUAL_STAGES.map((item, index) => (
                      <button
                        key={item}
                        aria-pressed={stage === item}
                        className={stage === item ? 'stage-option selected' : 'stage-option'}
                        onClick={() => { setStage(item); setShowStagePicker(false) }}
                      >
                        <span>{String(index + 1).padStart(2, '0')}</span>{stageLabels[item]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="garden-card">
                <div className="garden-card-top">
                  <div><span className="status-kicker">A MOMENT IN YOUR GARDEN</span><span className="live-dot" /></div>
                  <span className="day-count">MOMENT {String(stageIndex + 1).padStart(2, '0')} <i>/ 08</i></span>
                </div>
                <div className="artwork-stage" aria-label={'向日葵生命状态：' + currentPosture.en}>
                  <img
                    key={posture}
                    className="sunflower-artwork"
                    src={postureArtwork[posture]}
                    alt={'Sunflower 06 · ' + currentPosture.en}
                    onError={() => setArtworkMissing(true)}
                    hidden={artworkMissing}
                  />
                  {artworkMissing && (
                    <div className="artwork-pending">
                      <Flower2 size={28} strokeWidth={1} />
                      <span>BOTANICAL ARTWORK</span>
                      <small>正式透明素材待入库</small>
                    </div>
                  )}
                  <span className="artwork-caption">HELIANTHUS ANNUUS</span>
                  {stage !== 'blooming' && (
                    <span className="artwork-stage-note">阶段原画持续完善中 · 当前展示盛放阶段姿态预览</span>
                  )}
                </div>
                <div className="garden-card-bottom">
                  <div>
                    <span className="status-label">{currentPosture.zh} <i>·</i> {currentPosture.en}</span>
                    <p>{currentPosture.note}</p>
                  </div>
                  <button className="quiet-action" onClick={() => navigate('archive')}>植物档案 <span>↗</span></button>
                </div>
              </div>

              <div className="garden-lower">
                <div className="posture-panel">
                  <div className="section-heading">
                    <div><p className="eyebrow">LIFE POSTURE</p><h2>植物的生命姿态</h2></div>
                    <span className="preview-tag">ART PREVIEW</span>
                  </div>
                  <div className="posture-options">
                    {PLANT_POSTURES.map((item) => (
                      <button
                        key={item}
                        aria-pressed={posture === item}
                        onClick={() => { setPosture(item); setArtworkMissing(false) }}
                        className={'posture-option ' + item + (posture === item ? ' chosen' : '')}
                      >
                        <span className="posture-symbol">{item === 'flourishing' ? '✳' : item === 'poised' ? '◌' : '⌁'}</span>
                        <span><strong>{postureLabels[item].zh}</strong><small>{postureLabels[item].en}</small></span>
                        {posture === item && <span className="selected-mark">✓</span>}
                      </button>
                    ))}
                  </div>
                  <p className="preview-caption">仅用于视觉预览。正式体验中，植物姿态随生命节律自然呈现。</p>
                </div>

                <div className="time-panel">
                  <p className="eyebrow">GROWING IN ITS OWN TIME</p>
                  <h2>生长，不必赶时间。</h2>
                  <p>向日葵的旅程 · {stageLabels[stage]}</p>
                  <div className="timeline-track">
                    {SUNFLOWER_VISUAL_STAGES.map((item, index) => (
                      <button
                        key={item}
                        title={stageLabels[item]}
                        aria-label={'查看' + stageLabels[item] + '阶段'}
                        aria-pressed={stage === item}
                        onClick={() => setStage(item)}
                        className={index <= stageIndex ? 'timeline-step passed' : 'timeline-step'}
                      ><span /></button>
                    ))}
                  </div>
                  <div className="timeline-labels"><span>萌芽</span><span>盛放</span><span>成熟</span></div>
                  <div className="time-panel-actions">
                    <button className="text-link" onClick={() => navigate('archive')}>回望生长记录 <span>→</span></button>
                    <button className="quiet-moment-link" onClick={() => setShowQuietMoment(true)}><Wind size={14} /> 与植物静坐</button>
                  </div>
                </div>
              </div>
            </>
          )}

          {section === 'window' && (
            <section className="simple-page">
              <p className="eyebrow">A WINDOW TO EACH OTHER</p>
              <h1>窗台</h1>
              <p className="subheading">看见彼此的植物，也尊重彼此的节律。</p>
              <div className="empty-journal">
                <Heart size={26} strokeWidth={1.2} />
                <h2>让连接自然发生</h2>
                <p>在这里，你可以看看朋友的植物。每一株植物都有自己的时间，不比较，也不打扰。</p>
              </div>
            </section>
          )}

          {section === 'archive' && (
            <section className="simple-page">
              <p className="eyebrow">YOUR BOTANICAL JOURNAL</p>
              <h1>植物档案</h1>
              <p className="subheading">收藏那些真实发生过的变化。</p>
              <div className="empty-journal">
                <Archive size={26} strokeWidth={1.2} />
                <h2>让时间慢慢留下痕迹</h2>
                <p>植物的阶段与姿态，会在这里成为一份安静的记录。不补写缺席的日子，也不制造变化。</p>
              </div>
            </section>
          )}

          {section === 'profile' && (
            <section className="simple-page">
              <p className="eyebrow">YOUR PERSONAL SPACE</p>
              <h1>我的空间</h1>
              <p className="subheading">关于你与植物之间的连接。</p>
              <div className="profile-list">
                <div><span>个人资料</span><small>姓名与基础设置</small><b>→</b></div>
                <div><span>健康数据连接</span><small>由你决定是否建立连接</small><b>→</b></div>
                <div><span>隐私与权限</span><small>随时查看和管理授权</small><b>→</b></div>
                <div><span>关于 Petalya</span><small>万物有时 · Your Life. Your Bloom.</small><b>→</b></div>
              </div>
            </section>
          )}
        </section>
      </div>

      <nav className="mobile-nav" aria-label="移动端主导航">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} className={section === id ? 'mobile-link active' : 'mobile-link'} onClick={() => navigate(id)}>
            <Icon size={19} strokeWidth={1.5} /><span>{label}</span>
          </button>
        ))}
      </nav>
      <footer className="app-footer"><span>© PETALYA</span><span>万物有时 · YOUR LIFE. YOUR BLOOM.</span></footer>

      {showQuietMoment && (
        <div className="quiet-overlay" role="dialog" aria-modal="true" aria-labelledby="quiet-title">
          <button className="quiet-close" aria-label="返回花园" onClick={() => setShowQuietMoment(false)}><X size={19} /></button>
          <div className="quiet-content">
            <p className="eyebrow">A QUIET MOMENT</p>
            <div className="breath-art" aria-hidden="true"><span /><i /></div>
            <h2 id="quiet-title">与植物，静静待一会儿。</h2>
            <p>不必改变什么，也不必完成什么。</p>
            <p>只是看见它，也看见此刻的自己。</p>
            <button className="quiet-return" onClick={() => setShowQuietMoment(false)}>回到花园</button>
            <span className="quiet-footnote">安静观察 · 随时离开</span>
          </div>
        </div>
      )}
    </main>
  )
}
