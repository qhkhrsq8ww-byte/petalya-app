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
  const life = useLife(plant, plant.giftPending?.sentAt)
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

/** Plant pages are followed by one quiet planting page, so the garden can keep growing. */
function GardenMarks({ count, index, onPick }: { count: number; index: number; onPick: (i: number) => void }) {
  const { t } = useT()
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: count }, (_, i) => (
        <button key={i} type="button" aria-label={t(`第${i + 1}株植物`, `Plant ${i + 1}`)} onClick={() => onPick(i)} className="grid h-5 place-items-center">
          <span className={`block h-px rounded-full bg-ink transition-all duration-700 ${i === index ? 'w-5 opacity-60' : 'w-2 opacity-20'}`} />
        </button>
      ))}
      <button
        type="button"
        aria-label={t('种下一株', 'Plant another')}
        aria-current={index === count ? 'page' : undefined}
        onClick={() => onPick(count)}
        className={`grid h-6 w-6 place-items-center rounded-full transition-colors duration-700 ${index === count ? 'bg-umber/10 text-umber' : 'text-ink-faint/70 hover:text-umber'}`}
      >
        <Icon.plus />
      </button>
    </div>
  )
}

function GardenAddPage({ count, index }: { count: number; index: number }) {
  const { s, a } = useStore()
  const { t } = useT()
  const full = usedOf(s) >= capacityOf(s)
  const pick = (i: number) => a.patch({ gardenIndex: i })
  return (
    <>
      <StagePicture
        species={SPECIES.sunflower}
        stage={0}
        posture="poised"
        label={t('再种一株，让花园继续生长', 'Plant another and let the garden grow')}
      >
        <div className={`pt-arrive-late ${titleAt} pointer-events-none`}>
          <VerticalTitle
            name={t('再种一株', 'Another plant')}
            lines={[t('让花园继续生长', 'Let the garden grow')]}
          />
        </div>
      </StagePicture>
      <div className={`pt-arrive-late ${footAt}`}>
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[13px] font-light tracking-[0.16em] text-ink-soft">
              {t(`花园里已有 ${count} 株植物`, `${count} ${count === 1 ? 'plant' : 'plants'} in your garden`)}
            </p>
            <p className="mt-2 text-[11.5px] font-light leading-[1.8] tracking-[0.05em] text-ink-faint">
              {full
                ? t('种植位已满，整理后再种一株。', 'Every place is in use. Make room before planting again.')
                : t('播下一粒新种子，让花园多一份生长。', 'Sow another seed and let your garden grow.')}
            </p>
          </div>
          <GardenMarks count={count} index={index} onPick={pick} />
        </div>
        <div className="mt-5 flex items-center justify-between gap-4">
          <InkButton onClick={() => a.sheet(full ? { kind: 'capacity', reason: 'sow' } : { kind: 'sow' })}>
            {full ? t('查看种植位', 'View planting places') : t('播下一粒种子', 'Sow a seed')}
          </InkButton>
          <PlacesLine />
        </div>
      </div>
    </>
  )
}

function GardenFoot({ plant, count, index }: { plant: OwnedPlant; count: number; index: number }) {
  const { a } = useStore()
  const { t } = useT()
  const sp = SPECIES[plant.species]
  const life = useLife(plant, plant.giftPending?.sentAt)
  return (
    <div className={`pt-arrive-late ${footAt}`}>
      {life.hesitation > 0 && !plant.giftPending && (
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
          <GardenMarks count={count} index={index} onPick={(i) => a.patch({ gardenIndex: i })} />
          {plant.shares.length > 0 && (
            <button type="button" onClick={() => a.push({ name: 'shares', plant: plant.id })} className="ml-2 py-2 text-[10.5px] font-light tracking-[0.14em] text-ink-soft transition hover:text-ink [:lang(en)_&]:tracking-[0.02em]">
              {t(`${plant.shares.length} 扇窗`, `${plant.shares.length} open`)}
            </button>
          )}
          <IconButton label={t('赠送植物', 'Gift a plant')} onClick={() => a.sheet({ kind: 'composer', id: plant.id })} className="-mr-2">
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
  const index = Math.min(s.gardenIndex, plants.length)
  return (
    <div className="absolute inset-0">
      <Pager
        count={plants.length + 1}
        index={index}
        onIndex={(i) => a.patch({ gardenIndex: i })}
        render={(i) => i < plants.length
          ? <GardenPicture plant={plants[i]} />
          : <GardenAddPage count={plants.length} index={index} />}
      />
      <div className={`pt-arrive-late ${topRight}`}>{corner}</div>
      {index < plants.length && <GardenFoot plant={plants[index]} count={plants.length} index={index} />}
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
            {revoked ? t('移除这株植物并释放位置', 'Remove this plant and free the place') : t('移除这株植物并释放位置', 'Remove this plant and free the place')}
          </button>
        </div>
      )}
      <div className="flex items-end justify-between gap-4">
        <button key={plant.id} type="button" onClick={() => a.push({ name: 'windowPlant', id: plant.id })} className="group min-w-0 text-left" style={{ animation: 'pt-fade-in 1s ease both' }}>
          {plant.note && !revoked && <span className="mb-2 block text-[13px] font-light leading-[1.8] tracking-[0.06em] text-ink">“{t(plant.note)}”</span>}
          <span className="flex items-center gap-2 text-[11px] font-light tracking-[0.16em] text-ink-soft [:lang(en)_&]:tracking-[0.02em]">
            <span className="text-umber">{revoked ? t('对方已停止分享', 'The owner stopped sharing') : life.complete ? t('植物已完成生长', 'Plant life completed') : t(sp.stages[life.stage].name)}</span>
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
              {t('移除观看', 'Stop watching')}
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
          {t(`收到的邀请（${waiting}）`, `Invitations (${waiting})`)}
        </button>
      )}
      <IconButton label={t('分享管理', 'Sharing settings')} onClick={() => a.push({ name: 'sharing' })}>
        <Icon.window />
      </IconButton>
    </>
  )
  if (!items.length) {
    return (
      <EmptyPage
        title={t('窗台', 'Windowsill')}
        body={t('邀请重要的人把自己的植物分享给你。你可以通过植物的生长阶段和姿态，了解对方近期的身心状态；当植物呈现静养姿态时，不妨主动问候。', 'Invite someone important to share their plant with you. Its growth and posture offer a gentle glimpse of their recent well-being. If it enters a resting posture, consider reaching out.')}
        corner={corner}
      >
        <div className="mt-10 flex items-center gap-5">
          {waiting > 0 && (
            <button type="button" onClick={() => a.push({ name: 'porch' })} className="text-[11.5px] font-light tracking-[0.16em] text-umber transition hover:text-ink [:lang(en)_&]:tracking-[0.02em]">
              {t(`收到的邀请（${waiting}）`, `${waiting} invitations received`)}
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
