import { useEffect, useState, type ReactNode } from 'react'
import { useT } from './i18n'
import { DemoClock, DemoReceive } from './screens/Settings'
import { DAY, HOUR } from './lifecycle'
import { useStore } from './store'

const W = 390
const H = 844

function useFit() {
  const [s, setS] = useState(1)
  useEffect(() => {
    const fit = () => setS(Math.min(1, (window.innerHeight - 96) / H))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return Math.max(0.5, s)
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`py-1 text-left text-[13px] font-light tracking-[0.14em] transition-colors duration-700 ${active ? 'text-ink' : 'text-ink-faint hover:text-ink-soft'}`}
    >
      {children}
    </button>
  )
}

/** One device hung on a quiet wall, with a few notes beside it for review. */
export function Exhibition({ children }: { children: ReactNode }) {
  const s = useFit()
  const { s: st, a, lang, setLang } = useStore()
  const { t } = useT()
  return (
    <main className="flex min-h-full items-center justify-center gap-[clamp(40px,7vw,120px)] px-12 py-12">
      <aside className="w-[260px] shrink-0 self-center">
        <p className="font-latin text-[30px] italic leading-none text-ink">Petalya</p>
        <p className="mt-3 text-[12px] font-light tracking-[0.3em] text-ink-soft">{t('数字植物园 · V1.1', 'A living botanical garden · V1.1')}</p>
        <div className="mt-12 space-y-8">
          <div>
            <p className="mb-2 text-[10.5px] tracking-[0.3em] text-ink-faint">{t('进入方式', 'Begin as')}</p>
            <div className="flex flex-col">
              <Choice active={!st.onboarded} onClick={() => a.reset('new')}>
                {t('初次来访', 'A first visit')}
              </Choice>
              <Choice active={st.onboarded && st.plants.some((p) => p.id === 'p-new')} onClick={() => a.reset('sown')}>
                {t('刚刚播种 · 犹豫期', 'Just sown · hesitation')}
              </Choice>
              <Choice active={st.onboarded && st.archives.some((x) => x.id === 'a-first')} onClick={() => a.reset('returning')}>
                {t('示例花园 · 分享与窗台', 'Sample garden · sharing & window')}
              </Choice>
            </div>
          </div>
          <div>
            <p className="mb-2 text-[10.5px] tracking-[0.3em] text-ink-faint">{t('语言', 'Language')}</p>
            <div className="flex gap-5">
              <Choice active={lang === 'zh'} onClick={() => setLang('zh')}>
                中文
              </Choice>
              <Choice active={lang === 'en'} onClick={() => setLang('en')}>
                English
              </Choice>
            </div>
          </div>
          {st.onboarded && (
            <button type="button" onClick={() => a.patch({ stack: [{ name: 'lab' }], sheet: null, moment: null })} className="block text-left text-[13px] font-light tracking-[0.14em] text-umber transition hover:text-ink">
              Sunflower Asset Review →
            </button>
          )}
          {st.onboarded && (
            <div>
              <p className="mb-3 text-[10.5px] tracking-[0.3em] text-ink-faint">
                {t('模拟时间', 'Simulated time')}
                {st.offset > 0 && <span className="ml-2 tracking-[0.08em]">+{Math.floor(st.offset / DAY)}{t('日', 'd')} {Math.floor((st.offset % DAY) / HOUR)}{t('时', 'h')}</span>}
              </p>
              <DemoClock compact />
            </div>
          )}
          {st.onboarded && (
            <div>
              <p className="mb-3 text-[10.5px] tracking-[0.3em] text-ink-faint">{t('模拟另一端', 'The other side')}</p>
              <DemoReceive compact />
            </div>
          )}
          <p className="text-[11.5px] font-light leading-[1.9] tracking-[0.06em] text-ink-faint">
            {t('左右滑动切换植物，轻触植物感受它此刻的姿态。V1.1 · 当前仅开放向日葵。', 'Swipe between plants; touch a plant to sense its posture. V1.1 · sunflower only.')}
          </p>
        </div>
      </aside>
      <div style={{ width: W * s, height: H * s }} className="shrink-0">
        <div
          className="overflow-hidden rounded-[46px] bg-paper shadow-[0_1px_0_rgba(255,255,255,.5)_inset,0_30px_60px_-30px_rgba(74,52,36,.45),0_10px_24px_-12px_rgba(74,52,36,.25)]"
          style={{ width: W, height: H, transform: `scale(${s})`, transformOrigin: '0 0' }}
        >
          {children}
        </div>
      </div>
    </main>
  )
}
