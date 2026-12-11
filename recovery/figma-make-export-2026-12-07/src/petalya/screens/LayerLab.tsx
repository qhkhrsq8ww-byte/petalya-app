import { useState } from 'react'
import { asset } from '../assets'
import { useT } from '../i18n'
import type { PostureId } from '../postures'
import { PageHead, PaperGround, Section } from '../ui'

/**
 * 06 盛放期的分层验证：上部茎+花头 / 侧枝花蕾 / 下部茎叶。
 * 锚点来自原画实测（1200×1500 画布）：
 *   上部茎与花头在 (616, 690) 处与下部衔接；侧枝在 (548, 820) 处连接。
 */
const LAYERS = {
  lower: asset('sunflower-06-lower.png'),
  upper: asset('sunflower-06-upper.png'),
  bud: asset('sunflower-06-bud.png'),
}

const UPPER_ORIGIN = '51.3% 46%'
const BUD_ORIGIN = '45.7% 54.7%'

const DELTAS: Record<PostureId, { head: number; bud: number; label: string; en: string }> = {
  flourishing: { head: 4, bud: 2, label: '生机', en: 'Flourishing' },
  poised: { head: 0, bud: 0, label: '舒展', en: 'Poised' },
  resting: { head: -8, bud: -3, label: '静养', en: 'Resting' },
}

function LayeredFigure({ posture, showAnchors = false }: { posture: PostureId; showAnchors?: boolean }) {
  const d = DELTAS[posture]
  return (
    <div className="relative h-full w-full" style={{ aspectRatio: '4 / 5' }}>
      <img src={LAYERS.lower} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none object-contain" />
      <img
        src={LAYERS.bud}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-contain"
        style={{ transform: `rotate(${d.bud}deg)`, transformOrigin: BUD_ORIGIN, transition: 'transform 900ms cubic-bezier(.2,.8,.2,1)' }}
      />
      <img
        src={LAYERS.upper}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-contain"
        style={{ transform: `rotate(${d.head}deg)`, transformOrigin: UPPER_ORIGIN, transition: 'transform 900ms cubic-bezier(.2,.8,.2,1)' }}
      />
      {showAnchors && (
        <>
          <span aria-hidden className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-umber" style={{ left: '51.3%', top: '46%' }} />
          <span aria-hidden className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ochre" style={{ left: '45.7%', top: '54.7%' }} />
        </>
      )}
    </div>
  )
}

export function LayerLab() {
  const { t } = useT()
  const [posture, setPosture] = useState<PostureId>('poised')
  const [anchors, setAnchors] = useState(true)
  const [painted, setPainted] = useState(true)
  const chip = (on: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-light tracking-[0.08em] transition ${on ? 'border-umber/60 bg-ochre/10 text-ink' : 'border-ink/12 text-ink-soft hover:border-ink/30'}`
  const paintedSrc = `/art/sunflower/living-states/sunflower-06-${posture}.png`

  return (
    <PaperGround>
      <PageHead
        title={t('分层姿态实验', 'Layered posture lab')}
        sub={t('用画师交付的 06 三层素材验证：花头与侧枝各自绕关节旋转，下部茎叶不动。', 'Testing the artist’s three 06 layers: head and bud rotate around their joints while the lower stem stays still.')}
      />

      <Section className="mt-3">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(DELTAS) as PostureId[]).map((p) => (
            <button key={p} className={chip(posture === p)} onClick={() => setPosture(p)}>
              {t(DELTAS[p].label, DELTAS[p].en)} · {DELTAS[p].head}°
            </button>
          ))}
          <button className={chip(anchors)} onClick={() => setAnchors((v) => !v)}>
            {t('锚点', 'Anchors')}
          </button>
          <button className={chip(painted)} onClick={() => setPainted((v) => !v)}>
            {t('对照已画姿态', 'Compare painted')}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-[3px] border border-ink/10">
            <div className="h-[360px] bg-paper-deep/25">
              <LayeredFigure posture={posture} showAnchors={anchors} />
            </div>
            <p className="px-3 py-2 text-[10.5px] font-light tracking-[0.08em] text-ink-soft">
              {t('分层：花头 + 侧枝', 'Layered: head + bud')} · {DELTAS[posture].head}°
            </p>
          </div>
          <div className="rounded-[3px] border border-ink/10">
            <div className="h-[360px] bg-paper-deep/25">
              {painted ? (
                <img src={paintedSrc} alt="" className="h-full w-full object-contain" />
              ) : (
                <p className="grid h-full place-items-center text-[11px] text-ink-faint">{t('已关闭', 'Hidden')}</p>
              )}
            </div>
            <p className="px-3 py-2 text-[10.5px] font-light tracking-[0.08em] text-ink-soft">
              {t('画师交付的同类姿态', 'Artist-painted posture')}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {(Object.keys(DELTAS) as PostureId[]).map((p) => (
            <div key={p} className="rounded-[3px] border border-ink/10">
              <div className="h-[180px] bg-paper-deep/25">
                <LayeredFigure posture={p} />
              </div>
              <p className="px-2 py-2 text-[10px] font-light tracking-[0.08em] text-ink-soft">
                {t(DELTAS[p].label, DELTAS[p].en)} · {DELTAS[p].head}°
              </p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[11px] font-light leading-[1.8] tracking-[0.03em] text-ink-faint">
          {t(
            '左图是三层合成、按关节旋转；右图是画师原本画好的姿态。如果两者接近，说明“参数化姿态”可行，不需要为 24 种组合各画一张；如果差得远，就把差值反馈给画师。',
            'Left is three layers rotated at their joints; right is the artist’s painted posture. Close enough means parameterised postures are viable; a visible gap tells us what to hand back to the artist.',
          )}
        </p>
      </Section>
    </PaperGround>
  )
}
