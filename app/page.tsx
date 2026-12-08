'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Archive, ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, CircleUserRound,
  Flower2, Heart, Leaf, LockKeyhole, Settings2, Sprout, Users, Wind, X,
} from 'lucide-react'
import {
  DEFAULT_POSTURE, PLANT_POSTURES, SUNFLOWER_VISUAL_STAGES,
  type PlantPosture, type SunflowerVisualStage,
} from '@/lib/product-contract'

const stageLabels: Record<SunflowerVisualStage, string> = {
  germination: '萌芽', emergence: '出土', 'leaf-development': '展叶',
  'stem-elongation': '茎伸长', 'bud-formation': '花蕾形成',
  blooming: '盛放', 'seed-development': '结籽', maturation: '成熟',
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
type Detail = { title: string; subtitle: string; body: string; footnote?: string } | null

// Clearly marked prototype content: no real friends or personal data are connected.
const windowPlants = [
  { name: '小满', plant: '银杏', en: 'Ginkgo', state: '舒展', note: '叶片正慢慢舒开', tone: 'ginkgo' },
  { name: '阿禾', plant: '雏菊', en: 'Daisy', state: '生机', note: '迎着光，安静盛开', tone: 'daisy' },
  { name: '林间', plant: '玫瑰', en: 'Rose', state: '静养', note: '在自己的节律里休息', tone: 'rose' },
  { name: '知夏', plant: '向日葵', en: 'Sunflower', state: '舒展', note: '正在积蓄下一段生长', tone: 'sunflower' },
]
const archiveMoments = [
  { stage: '萌芽', date: '旅程的开始', note: '一切从安静的开始发生', index: '01' },
  { stage: '出土', date: '向光而行', note: '第一片新绿探出土壤', index: '02' },
  { stage: '展叶', date: '叶片舒展', note: '新的叶片逐渐展开', index: '03' },
  { stage: '茎伸长', date: '向上生长', note: '茎秆逐渐挺立', index: '04' },
  { stage: '花蕾形成', date: '花蕾初现', note: '花盘开始显露轮廓', index: '05' },
  { stage: '盛放', date: '此刻的花园', note: '花朵完整舒展', index: '06' },
  { stage: '结籽', date: '新的积累', note: '花盘逐渐形成种子', index: '07' },
  { stage: '成熟', date: '一段旅程的收束', note: '种子成熟，等待新的开始', index: '08' },
]

export default function Home() {
  const [section, setSection] = useState<Section>('garden')
  const [posture, setPosture] = useState<PlantPosture>(DEFAULT_POSTURE)
  const [stage, setStage] = useState<SunflowerVisualStage>('blooming')
  const [showStagePicker, setShowStagePicker] = useState(false)
  const [showQuietMoment, setShowQuietMoment] = useState(false)
  const [artworkMissing, setArtworkMissing] = useState(false)
  const [selectedFriend, setSelectedFriend] = useState<number | null>(null)
  const [archiveSelection, setArchiveSelection] = useState(5)
  const [detail, setDetail] = useState<Detail>(null)
  const quietCloseRef = useRef<HTMLButtonElement>(null)
  const detailCloseRef = useRef<HTMLButtonElement>(null)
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
    setDetail(null)
    setSelectedFriend(null)
  }

  useEffect(() => {
    if (!showQuietMoment && !detail && selectedFriend === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowQuietMoment(false)
        setDetail(null)
        setSelectedFriend(null)
        setSelectedFriend(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showQuietMoment, detail, selectedFriend])

  useEffect(() => {
    if (showQuietMoment) quietCloseRef.current?.focus()
    else if (detail || selectedFriend !== null) detailCloseRef.current?.focus()
  }, [showQuietMoment, detail])

  const openProfileDetail = (key: string) => {
    const details: Record<string, NonNullable<Detail>> = {
      personal: { title: '个人资料', subtitle: 'ABOUT YOU', body: '这里将用于展示你的基础资料与植物偏好。当前为交互原型，不会收集或保存个人信息。' },
      health: { title: '健康数据连接', subtitle: 'A GENTLE CONNECTION', body: '未来可在这里选择是否连接 Apple Health，并随时查看授权范围。Petalya 只读取你允许的数据，不在此原型中请求任何权限。', footnote: '当前为界面预览 · 尚未连接 HealthKit' },
      privacy: { title: '隐私与权限', subtitle: 'YOUR DATA, YOUR CHOICE', body: '健康数据以本地优先为原则。你可以决定是否建立连接，也可以随时停止。朋友只能看见你主动分享的植物表达，不会看到健康数字。' },
      about: { title: '关于 Petalya', subtitle: '万物有时', body: 'Petalya 是一座安静的数字植物园。植物依循自己的生命节律生长，不需要打卡、照料或比较。', footnote: 'Your Life. Your Bloom.' },
    }
    setDetail(details[key])
  }

  return (
    <main className="app-frame">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('garden')} aria-label="返回 Petalya 花园">
          <span className="brand-mark"><Leaf size={17} strokeWidth={1.4} /></span>
          <span className="brand-copy"><strong>PETALYA</strong><small>万物有时</small></span>
        </button>
        <div className="topbar-right">
          <span className="season-label">YOUR LIFE. YOUR BLOOM.</span>
          <button className="icon-button" aria-label="打开我的空间" onClick={() => navigate('profile')}><Settings2 size={18} /></button>
        </div>
      </header>

      <div className="main-layout">
        <aside className="side-nav" aria-label="主导航">
          <div className="side-nav-label">YOUR SPACE</div>
          {navItems.map(({ id, label, en, icon: Icon }) => (
            <button key={id} className={section === id ? 'side-link active' : 'side-link'} aria-current={section === id ? 'page' : undefined} onClick={() => navigate(id)}>
              <Icon size={17} strokeWidth={1.5} /><span><strong>{label}</strong><small>{en}</small></span>
            </button>
          ))}
          <div className="side-note"><span className="tiny-dot" /> A quiet place to grow</div>
        </aside>

        <section className="content-area" key={section}>
          {section === 'garden' && (
            <>
              <div className="welcome-row">
                <div><p className="eyebrow">A QUIET BOTANICAL GARDEN</p><h1>在这里，慢慢生长。</h1><p className="subheading">每一种生命，都有自己的时间。</p></div>
                <button className="plant-switch" aria-expanded={showStagePicker} onClick={() => setShowStagePicker(!showStagePicker)}>
                  <span className="plant-switch-icon"><Sprout size={17} /></span>
                  <span><strong>向日葵的旅程</strong><small>Sunflower · 8 moments</small></span>
                  <ChevronDown size={15} className={showStagePicker ? 'chevron open' : 'chevron'} />
                </button>
              </div>

              {showStagePicker && (
                <div className="stage-popover">
                  <p className="eyebrow">A SUNFLOWER THROUGH TIME</p><p className="stage-intro">从一粒种子开始，沿着它自己的节律生长。</p>
                  <div className="stage-options">
                    {SUNFLOWER_VISUAL_STAGES.map((item, index) => (
                      <button key={item} aria-pressed={stage === item} className={stage === item ? 'stage-option selected' : 'stage-option'} onClick={() => { setStage(item); setShowStagePicker(false) }}>
                        <span>{String(index + 1).padStart(2, '0')}</span>{stageLabels[item]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="garden-card">
                <div className="garden-card-top">
                  <span className="status-kicker">BOTANICAL ART PREVIEW</span>
                  <span className="day-count">第 {String(stageIndex + 1).padStart(2, '0')} 幕 <i>/ 08</i></span>
                </div>
                <div className="artwork-stage" aria-label={'向日葵盛放阶段姿态预览：' + currentPosture.en}>
                  {!artworkMissing ? (
                    <img key={posture} className="sunflower-artwork" src={postureArtwork[posture]} alt={'向日葵盛放阶段 · ' + currentPosture.zh + '姿态'} onError={() => setArtworkMissing(true)} />
                  ) : (
                    <div className="artwork-pending"><Flower2 size={28} strokeWidth={1} /><span>BOTANICAL ARTWORK</span><small>正式透明素材待入库</small></div>
                  )}
                  <span className="artwork-caption">HELIANTHUS ANNUUS</span>
                  {stage !== 'blooming' && <span className="artwork-stage-note">当前选择：{stageLabels[stage]} · 该阶段原画尚未接入</span>}
                </div>
                <div className="garden-card-bottom">
                  <div><span className="status-label">{currentPosture.zh} <i>·</i> {currentPosture.en}</span><p>{currentPosture.note}</p></div>
                  <button className="quiet-action" onClick={() => navigate('archive')}>植物档案 <span>↗</span></button>
                </div>
              </div>

              <div className="garden-lower">
                <div className="posture-panel">
                  <div className="section-heading"><div><p className="eyebrow">LIFE POSTURE</p><h2>植物的生命姿态</h2></div><span className="preview-tag">ART PREVIEW</span></div>
                  <div className="posture-options">
                    {PLANT_POSTURES.map((item) => (
                      <button key={item} aria-pressed={posture === item} onClick={() => { setPosture(item); setArtworkMissing(false) }} className={'posture-option ' + item + (posture === item ? ' chosen' : '')}>
                        <span className="posture-symbol">{item === 'flourishing' ? '✳' : item === 'poised' ? '◌' : '⌁'}</span>
                        <span><strong>{postureLabels[item].zh}</strong><small>{postureLabels[item].en}</small></span>
                        {posture === item && <span className="selected-mark">✓</span>}
                      </button>
                    ))}
                  </div>
                  <p className="preview-caption">仅用于视觉预览。正式体验中，植物姿态随生命节律自然呈现。</p>
                </div>
                <div className="time-panel">
                  <p className="eyebrow">GROWING IN ITS OWN TIME</p><h2>生长，不必赶时间。</h2><p>向日葵的旅程 · {stageLabels[stage]}</p>
                  <div className="timeline-track">
                    {SUNFLOWER_VISUAL_STAGES.map((item, index) => (
                      <button key={item} title={stageLabels[item]} aria-label={'查看' + stageLabels[item] + '阶段'} aria-pressed={stage === item} onClick={() => setStage(item)} className={stage === item ? 'timeline-step current' : 'timeline-step'}><span /></button>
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
            <section className="simple-page window-page">
              <p className="eyebrow">A WINDOW TO EACH OTHER</p><h1>窗台</h1><p className="subheading">看见彼此的植物，也尊重彼此的节律。</p>
              <div className="window-intro-row"><div><h2>窗边的植物</h2><p>每一株植物，都有自己的时间。</p></div><span className="preview-tag">INTERACTION PREVIEW</span></div>
              <div className="friend-carousel" aria-label="朋友的植物，可横向浏览">
                {windowPlants.map((friend, index) => (
                  <button key={friend.name} className={'friend-card ' + friend.tone} onClick={() => setSelectedFriend(index)} aria-label={'查看' + friend.name + '的' + friend.plant}>
                    <span className="friend-art"><span className="friend-art-stem" /><span className="friend-art-leaf leaf-a" /><span className="friend-art-leaf leaf-b" /><span className="friend-art-bloom" /></span>
                    <span className="friend-card-meta"><strong>{friend.name} · {friend.plant}</strong><small>{friend.en} / {friend.state}</small><span>{friend.note}</span></span>
                    <span className="friend-open">↗</span>
                  </button>
                ))}
              </div>
              <div className="window-footnote"><Heart size={14} /> 不比较，不打扰。只是偶尔看见彼此。</div>
              <p className="prototype-note">以上为交互示意内容，不代表真实好友或已连接的社交数据。</p>
              {selectedFriend !== null && (
                <div className="detail-overlay" role="dialog" aria-modal="true" aria-labelledby="friend-detail-title" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedFriend(null) }}>
                  <div className="detail-sheet">
                    <button ref={detailCloseRef} className="detail-close" aria-label="关闭详情" onClick={() => setSelectedFriend(null)}><X size={18} /></button>
                    <p className="eyebrow">A FRIEND'S WINDOWSILL</p><div className={'friend-detail-art ' + windowPlants[selectedFriend].tone}><Flower2 size={52} strokeWidth={1} /></div>
                    <h2 id="friend-detail-title">{windowPlants[selectedFriend].name} 的{windowPlants[selectedFriend].plant}</h2>
                    <p className="detail-subtitle">{windowPlants[selectedFriend].en} · {windowPlants[selectedFriend].state}</p>
                    <p className="detail-copy">{windowPlants[selectedFriend].note}。每一株植物都有自己的节律。</p>
                    <span className="prototype-note">原型示意 · 未连接真实好友</span>
                  </div>
                </div>
              )}
            </section>
          )}

          {section === 'archive' && (
            <section className="simple-page archive-page">
              <p className="eyebrow">YOUR BOTANICAL JOURNAL</p><h1>植物档案</h1><p className="subheading">收藏那些真实发生过的变化。</p>
              <div className="archive-layout">
                <div className="archive-list" aria-label="向日葵的八个阶段">
                  {archiveMoments.map((moment, index) => (
                    <button key={moment.index} className={archiveSelection === index ? 'archive-item selected' : 'archive-item'} aria-pressed={archiveSelection === index} onClick={() => setArchiveSelection(index)}>
                      <span className="archive-index">{moment.index}</span><span className="archive-item-copy"><strong>{moment.stage}</strong><small>{moment.date}</small></span><ChevronRight size={15} />
                    </button>
                  ))}
                </div>
                <div className="archive-detail">
                  <span className="eyebrow">SUNFLOWER · MOMENT {archiveMoments[archiveSelection].index}</span>
                  <div className="archive-detail-art"><Flower2 size={40} strokeWidth={1} /></div>
                  <h2>{archiveMoments[archiveSelection].stage}</h2>
                  <p>{archiveMoments[archiveSelection].note}</p>
                  <span className="archive-detail-caption">阶段档案交互预览 · 正式记录尚未接入</span>
                </div>
              </div>
              <p className="archive-principle">不补写缺席的日子，也不制造变化。</p>
            </section>
          )}

          {section === 'profile' && (
            <section className="simple-page profile-page">
              <p className="eyebrow">YOUR PERSONAL SPACE</p><h1>我的空间</h1><p className="subheading">关于你与植物之间的连接。</p>
              <div className="profile-list">
                <button onClick={() => openProfileDetail('personal')}><span>个人资料</span><small>姓名与基础设置</small><b><ChevronRight size={16} /></b></button>
                <button onClick={() => openProfileDetail('health')}><span>健康数据连接</span><small>由你决定是否建立连接</small><b><ChevronRight size={16} /></b></button>
                <button onClick={() => openProfileDetail('privacy')}><span>隐私与权限</span><small>随时查看和管理授权</small><b><ChevronRight size={16} /></b></button>
                <button onClick={() => openProfileDetail('about')}><span>关于 Petalya</span><small>万物有时 · Your Life. Your Bloom.</small><b><ChevronRight size={16} /></b></button>
              </div>
              <div className="privacy-reminder"><LockKeyhole size={15} /><span>你的数据属于你。是否建立连接，始终由你决定。</span></div>
            </section>
          )}
        </section>
      </div>

      <nav className="mobile-nav" aria-label="移动端主导航">
        {navItems.map(({ id, label, icon: Icon }) => <button key={id} className={section === id ? 'mobile-link active' : 'mobile-link'} aria-current={section === id ? 'page' : undefined} onClick={() => navigate(id)}><Icon size={19} strokeWidth={1.5} /><span>{label}</span></button>)}
      </nav>
      <footer className="app-footer"><span>© PETALYA</span><span>万物有时 · YOUR LIFE. YOUR BLOOM.</span></footer>

      {showQuietMoment && (
        <div className="quiet-overlay" role="dialog" aria-modal="true" aria-labelledby="quiet-title" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowQuietMoment(false) }}>
          <button ref={quietCloseRef} className="quiet-close" aria-label="关闭静坐" onClick={() => setShowQuietMoment(false)}><X size={19} /></button>
          <div className="quiet-content"><p className="eyebrow">A QUIET MOMENT</p><div className="breath-art" aria-hidden="true"><span /><i /></div><h2 id="quiet-title">与植物，静静待一会儿。</h2><p>不必改变什么，也不必完成什么。</p><p>只是看见它，也看见此刻的自己。</p><button className="quiet-return" onClick={() => setShowQuietMoment(false)}>回到花园</button><span className="quiet-footnote">安静观察 · 随时离开</span></div>
        </div>
      )}

      {detail && (
        <div className="detail-overlay" role="dialog" aria-modal="true" aria-labelledby="profile-detail-title" onMouseDown={(e) => { if (e.target === e.currentTarget) setDetail(null) }}>
          <div className="detail-sheet">
            <button ref={detailCloseRef} className="detail-close" aria-label="关闭详情" onClick={() => setDetail(null)}><X size={18} /></button>
            <p className="eyebrow">{detail.subtitle}</p><h2 id="profile-detail-title">{detail.title}</h2><p className="detail-copy">{detail.body}</p>{detail.footnote && <span className="detail-footnote">{detail.footnote}</span>}
            <button className="quiet-return" onClick={() => setDetail(null)}>返回</button>
          </div>
        </div>
      )}
    </main>
  )
}
