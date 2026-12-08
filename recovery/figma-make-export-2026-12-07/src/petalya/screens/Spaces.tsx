import type { ReactNode } from 'react'
import { dayText, useT } from '../i18n'
import { completedAt, CURTAIN, leftText, PORCH } from '../lifecycle'
import { InkButton } from '../Scene'
import { POSTURES, type PostureId } from '../postures'
import { SPECIES } from '../species'
import { capacityOf, postureOf, useNow, usedOf, useStore, type OwnedPlant, type WindowPlant } from '../store'
import { Icon, IconButton, Pager, PagerMarks, PaperGround } from '../ui'
import { modeName, StagePicture, useLife, useWhisper, VerticalTitle } from './common'

const topRight = 'absolute right-[18px] top-[max(52px,6.2cqh)] z-10 flex items-center'
const titleAt = 'absolute left-8 top-[max(66px,8cqh)]'
const footAt = 'absolute bottom-[max(84px,10cqh)] left-8 right-8'

/** Places used / total, said quietly beneath a space. */
function PlacesLine() {
  const { s, a } = useStore()
  const { t } = useT()
  const used = usedOf(s)
  const cap = capacityOf(s)
  return (
    <button type="button" onClick={() => a.push({ name: 'slots' })} className="text-[10.5px] font-light tracking-[0.18em] text-ink-faint transition hover:text-ink-soft [:lang(en)_&]:tracking-[0.04em]">
      {t(`种植位 ${used} / ${cap}`, `Places ${used} / ${cap}`)}
    </button>
  )
}

export function EmptyPage({ title, body, action, children, corner }: { title: string; body: string; action?: ReactNode; children?: ReactNode; corner?: ReactNode }) {
  return (
    <PaperGround>
      <div className="flex flex-1 flex-col justify-center px-10 pb-28">
        <span aria-hidden className="mb-8 block h-px w-10 bg-umber/40" />
        <p className="text-[22px] font-light tracking-[0.3em] text-ink [:lang(en)_&]:tracking-[0.01em]">{title}</p>
        <p className="mt-3 text-[13px] font-light leading-[1.9] tracking-[0.06em] text-ink-soft">{body}</p>
        {action && <div className="mt-8">{action}</div>}
        {children}
      </div>
      {corner && <div className={topRight}>{corner}</div>}
    </PaperGround>
  )
}

/* ——— Garden · 花园 ——— */

function GardenPicture({ plant }: { plant: OwnedPlant }) {
  const { s } = useStore()
  const { t } = useT()
  const sp = SPECIES[plant.species]
  const life = useLife(plant)
  const posture = postureOf(plant, s.health)
  const w = useWhisper(posture)
  return (
    <StagePicture species={sp} stage={life.stage} posture={posture} onPlant={w.touch} label={t(`${sp.name.zh}，轻触听它此刻的姿态`, `${sp.name.en} — touch to sense its posture`)}>
      <div className={`pt-arrive-late ${titleAt} pointer-events-none`}>
        <VerticalTitle name={t(sp.name)} lines={[t(dayText(life.day))]} whisper={w.node} />
      </div>
    </StagePicture>
  )
}

function GardenFoot({ plant, count, index }: { plant: OwnedPlant; count: number; index: number }) {
  const { a } = useStore()
  const { t } = useT()
  const sp = SPECIES[plant.species]
  const life = useLife(plant)
  return (
    <div className={`pt-arrive-late ${footAt}`}>
      {life.hesitation > 0 && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-full bg-paper/75 py-2 pl-4 pr-2 backdrop-blur-sm" style={{ animation: 'pt-fade-in 1s ease both' }}>
          <p className="min-w-0 text-[11px] font-light leading-snug tracking-[0.1em] text-ink-soft [:lang(en)_&]:tracking-[0.02em]">
            <span className="text-umber">{t('萌芽犹豫期', 'Hesitation')}</span>
            <span className="ml-2">{t(`还有 ${leftText(life.hesitation).zh} 可收回`, `${leftText(life.hesitation).en} left to take it back`)}</span>
          </p>
          <button type="button" onClick={() => a.sheet({ kind: 'retract', id: plant.id })} className="shrink-0 rounded-full px-3 py-1 text-[11px] font-light tracking-[0.16em] text-ink transition hover:bg-ink/5 [:lang(en)_&]:tracking-[0.02em]">
            {t('收回种子', 'Take back')}
          </button>
        </div>
      )}
      <div className="flex items-end justify-between gap-4">
        <button key={plant.id} type="button" onClick={() => a.push({ name: 'plant', id: plant.id })} className="group text-left" style={{ animation: 'pt-fade-in 1s ease both' }}>
          <span className="block text-[14px] font-light tracking-[0.24em] text-umber [:lang(en)_&]:tracking-[0.02em]">{t(sp.stages[life.stage].name)}</span>
          <span className="mt-1 flex items-center gap-2 text-[11px] font-light tracking-[0.16em] text-ink-soft [:lang(en)_&]:tracking-[0.02em]">
            {t(modeName(plant.mode))}

            <span className="text-ink-faint transition-transform duration-700 group-hover:translate-x-0.5">
              <Icon.chevron />
            </span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          <PagerMarks count={count} index={index} onPick={(i) => a.patch({ gardenIndex: i })} />
          {plant.shares.length > 0 && (
            <button type="button" onClick={() => a.push({ name: 'shares', plant: plant.id })} className="ml-2 py-2 text-[10.5px] font-light tracking-[0.14em] text-ink-soft transition hover:text-ink [:lang(en)_&]:tracking-[0.02em]">
              {t(`${plant.shares.length} 扇窗`, `${plant.shares.length} open`)}
            </button>
          )}
          <IconButton label={t('分享此植物（打开一扇窗）', 'Share this plant (open a window)')} onClick={() => a.sheet({ kind: 'composer', id: plant.id })} className="-mr-2">
            <Icon.share />
          </IconButton>
        </div>
      </div>
    </div>
  )
}

export function GardenSpace() {
  const { s, a } = useStore()
  const { t } = useT()
  const plants = s.plants
  const corner = (
    <>
      <IconButton label={t('生命档案', 'Life archive')} onClick={() => a.push({ name: 'archives' })} className="relative">
        <Icon.archive />
      </IconButton>
      <IconButton label={t('设置', 'Settings')} onClick={() => a.push({ name: 'settings' })}>
        <Icon.settings />
      </IconButton>
    </>
  )
  if (!plants.length) {
    const full = usedOf(s) >= capacityOf(s)
    return (
      <EmptyPage
        title={t('花园还空着', 'Your garden is quiet')}
        body={
          full
            ? t('种植位都在窗台上陪着别人的植物。等它们谢幕、移除一株，或添一个种植位，就能再播一粒种子。', 'Every place is on your window with others’ plants. When one takes its bow, when you remove one, or with another place, you can sow again.')
            : t('播下一粒向日葵的种子，陪它从种子走到结籽。', 'Sow a sunflower seed, and keep it company from seed to seed.')
        }
        action={<InkButton onClick={() => a.sheet(full ? { kind: 'capacity', reason: 'sow' } : { kind: 'sow' })}>{t('播下一粒种子', 'Sow a seed')}</InkButton>}
        corner={corner}
      >
        <div className="mt-10 flex items-center gap-5">
          {s.archives.length > 0 && (
            <button type="button" onClick={() => a.push({ name: 'archives' })} className="text-[11.5px] font-light tracking-[0.16em] text-ink-soft transition hover:text-ink [:lang(en)_&]:tracking-[0.02em]">
              {t(`生命档案 · ${s.archives.length}`, `Life archive · ${s.archives.length}`)}
            </button>
          )}
          <PlacesLine />
        </div>
      </EmptyPage>
    )
  }
  const index = Math.min(s.gardenIndex, plants.length - 1)
  return (
    <div className="absolute inset-0">
      <Pager count={plants.length} index={index} onIndex={(i) => a.patch({ gardenIndex: i })} render={(i) => <GardenPicture plant={plants[i]} />} />
      <div className={`pt-arrive-late ${topRight}`}>{corner}</div>
      <GardenFoot plant={plants[index]} count={plants.length} index={index} />
    </div>
  )
}

/* ——— Window · 窗台 ——— */

function WindowPicture({ plant }: { plant: WindowPlant }) {
  const { a } = useStore()
  const { t } = useT()
  const sp = SPECIES[plant.species]
  const life = useLife(plant, plant.revokedAt)
  const w = useWhisper(plant.posture)
  const name = t(plant.owner.name)
  const revoked = !!plant.revokedAt
  const curtainLeft = completedAt(plant) + CURTAIN - life.now
  return (
    <StagePicture
      species={sp}
      stage={life.stage}
      posture={plant.posture}
      complete={life.complete}
      frozen={revoked}
      onPlant={life.complete || revoked ? () => a.push({ name: 'windowPlant', id: plant.id }) : w.touch}
      label={t(`${name}的${sp.name.zh}`, `${name}’s ${sp.name.en.toLowerCase()}`)}
    >
      <div className={`pt-arrive-late ${titleAt} pointer-events-none`}>
        <VerticalTitle
          name={t(sp.name)}
          lines={revoked ? [t(`来自${name}`, `From ${name}`), t('窗已关上', 'Window closed')] : life.complete ? [t(`来自${name}`, `From ${name}`), t('谢幕', 'Curtain call')] : [t(`来自${name}`, `From ${name}`), t(dayText(life.day))]}
          whisper={life.complete || revoked ? undefined : w.node}
        />
      </div>
      {(life.complete || revoked) && (
        <div className="pointer-events-none absolute right-8 top-[max(120px,14cqh)] max-w-[55%] text-right" style={{ animation: 'pt-fade-in 2s ease both' }}>
          {revoked ? (
            <>
              <p className="text-[11px] font-light leading-[1.8] tracking-[0.2em] text-ink-soft [:lang(en)_&]:tracking-[0.04em]">{t('主人已停止分享', 'Its owner stopped sharing')}</p>
              <p className="mt-1 text-[10.5px] font-light tracking-[0.14em] text-ink-faint [:lang(en)_&]:tracking-[0.02em]">{t('画面停在了最后一刻', 'The picture rests at its last moment')}</p>
            </>
          ) : (
            <>
              <p className="text-[11px] font-light tracking-[0.24em] text-ink-soft [:lang(en)_&]:tracking-[0.04em]">{t('已自然完成', 'Completed')}</p>
              <p className="mt-1 text-[10.5px] font-light tracking-[0.16em] text-ink-faint [:lang(en)_&]:tracking-[0.02em]">{t(`${leftText(curtainLeft).zh}后自动释放位置`, `Place frees itself in ${leftText(curtainLeft).en}`)}</p>
            </>
          )}
        </div>
      )}
    </StagePicture>
  )
}

function WindowFoot({ plant, count, index }: { plant: WindowPlant; count: number; index: number }) {
  const { a } = useStore()
  const { t } = useT()
  const sp = SPECIES[plant.species]
  const life = useLife(plant, plant.revokedAt)
  const revoked = !!plant.revokedAt
  const quiet = 'rounded-full border border-ink/15 bg-paper/60 px-3.5 py-1.5 text-[11px] font-light tracking-[0.14em] text-ink transition hover:border-umber/40 backdrop-blur-sm [:lang(en)_&]:tracking-[0.02em]'
  return (
    <div className={`pt-arrive-late ${footAt}`}>
      {(revoked || life.complete) && (
        <div className="mb-4" style={{ animation: 'pt-fade-in 1s ease both' }}>
          <button type="button" onClick={() => a.sheet({ kind: 'removeView', id: plant.id })} className={quiet}>
            {revoked ? t('移除并释放种植位', 'Remove and free the place') : t('提前释放位置', 'Free the place now')}
          </button>
        </div>
      )}
      <div className="flex items-end justify-between gap-4">
        <button key={plant.id} type="button" onClick={() => a.push({ name: 'windowPlant', id: plant.id })} className="group min-w-0 text-left" style={{ animation: 'pt-fade-in 1s ease both' }}>
          {plant.note && !revoked && <span className="mb-2 block text-[13px] font-light leading-[1.8] tracking-[0.06em] text-ink">“{t(plant.note)}”</span>}
          <span className="flex items-center gap-2 text-[11px] font-light tracking-[0.16em] text-ink-soft [:lang(en)_&]:tracking-[0.02em]">
            <span className="text-umber">{revoked ? t('已停止分享', 'Sharing stopped') : life.complete ? t('自然完成', 'Completed') : t(sp.stages[life.stage].name)}</span>
            {!revoked && !life.complete && <span>{t(POSTURE_NAME[plant.posture])}</span>}
            <span>
              {t(plant.owner.name)}
              {plant.owner.place ? ` · ${t(plant.owner.place)}` : ''}
            </span>
            <span className="text-ink-faint">
              <Icon.chevron />
            </span>
          </span>
        </button>
        <div className="flex shrink-0 items-center gap-2 pb-1">
          <PagerMarks count={count} index={index} onPick={(i) => a.patch({ windowIndex: i })} />
          {!revoked && !life.complete && (
            <button type="button" onClick={() => a.sheet({ kind: 'removeView', id: plant.id })} className="ml-1 py-1 text-[10.5px] font-light tracking-[0.16em] text-ink-faint transition hover:text-ink [:lang(en)_&]:tracking-[0.02em]">
              {t('移除', 'Remove')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const POSTURE_NAME = Object.fromEntries(POSTURES.map((p) => [p.id, { zh: p.name, en: p.en }])) as Record<PostureId, { zh: string; en: string }>

export function WindowSpace() {
  const { s, a } = useStore()
  const { t } = useT()
  const now = useNow()
  const items = s.windowHidden ? [] : s.window
  const waiting = s.porch.filter((i) => now < i.arrivedAt + PORCH).length
  const corner = (
    <>
      {waiting > 0 && (
        <button type="button" onClick={() => a.push({ name: 'porch' })} className="mr-1 flex items-center gap-1.5 rounded-full bg-paper/70 px-3 py-1.5 text-[11px] font-light tracking-[0.12em] text-umber backdrop-blur-sm transition hover:bg-paper [:lang(en)_&]:tracking-[0.02em]">
          <Icon.porch />
          {t(`待安放邀请（${waiting}）`, `Waiting (${waiting})`)}
        </button>
      )}
      <IconButton label={t('分享与窗台', 'Sharing & window')} onClick={() => a.push({ name: 'sharing' })}>
        <Icon.window />
      </IconButton>
    </>
  )
  if (!items.length) {
    return (
      <EmptyPage
        title={t('窗台还空着', 'The window is empty')}
        body={t('让关心，有一种安静的表达。邀请亲友将他们的植物送到你的窗台。透过植物的生长与姿态，持续关注他们近期的身心状态。当植物呈现出低落、收敛的姿态时，及时送上一句问候。', 'A quiet way to show you care. Invite the people close to you to place their plants on your windowsill. Follow their recent well-being through each plant’s growth and posture. When a plant appears subdued or withdrawn, let it be a gentle reminder to send a kind message.')}
        corner={corner}
      >
        <div className="mt-10 flex items-center gap-5">
          {waiting > 0 && (
            <button type="button" onClick={() => a.push({ name: 'porch' })} className="text-[11.5px] font-light tracking-[0.16em] text-umber transition hover:text-ink [:lang(en)_&]:tracking-[0.02em]">
              {t(`待安放邀请（${waiting}）`, `${waiting} invitation${waiting > 1 ? 's' : ''} waiting`)}
            </button>
          )}
          <PlacesLine />
        </div>
      </EmptyPage>
    )
  }
  const index = Math.min(s.windowIndex, items.length - 1)
  return (
    <div className="absolute inset-0">
      <Pager count={items.length} index={index} onIndex={(i) => a.patch({ windowIndex: i })} render={(i) => <WindowPicture plant={items[i]} />} />
      <div className={`pt-arrive-late ${topRight}`}>{corner}</div>
      <WindowFoot plant={items[index]} count={items.length} index={index} />
    </div>
  )
}
