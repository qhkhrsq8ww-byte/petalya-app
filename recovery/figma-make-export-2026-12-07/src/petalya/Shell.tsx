import { useEffect, useRef, useState, type ReactNode } from 'react'
import { DaylightContext, useDaylight } from './daylight'
import { dayText, useT } from './i18n'
import { completedAt, hesitationLeft, isComplete, leftText, PORCH, SLOT_PRICE, stageOf } from './lifecycle'
import { InkButton } from './Scene'
import { SPECIES } from './species'
import { capacityOf, hasRoom, nowOf, postureOf, usedOf, useStore, type Mode, type Route, type Sheet } from './store'
import { Row, SheetFrame, TabBar, Toggle } from './ui'
import { HEALTH_TYPES, HealthPromises, ModeChoice, StagePicture, StageThumb, VerticalTitle } from './screens/common'
import { GrowthLab } from './screens/GrowthLab'
import { LayerLab } from './screens/LayerLab'
import { Lab } from './screens/Lab'
import { Onboarding } from './screens/Onboarding'
import { ArchiveList, ArchiveView, PlantDetail, PlantsList, Sit, WindowPlantView } from './screens/Plants'
import { Composer, Delivery, Shares } from './screens/Share'
import { Porch, Slots } from './screens/Porch'
import { Account, Health, Notifications, Privacy, Rules, Settings, Sharing } from './screens/Settings'
import { GardenSpace, WindowSpace } from './screens/Spaces'

function RouteView({ route }: { route: Route }) {
  switch (route.name) {
    case 'plant':
      return <PlantDetail id={route.id} />
    case 'sit':
      return <Sit id={route.id} />
    case 'archive':
      return <ArchiveView id={route.id} />
    case 'archives':
      return <ArchiveList />
    case 'plants':
      return <PlantsList />
    case 'windowPlant':
      return <WindowPlantView id={route.id} />
    case 'delivery':
      return <Delivery plantId={route.plant} shareId={route.share} />
    case 'shares':
      return <Shares plantId={route.plant} />
    case 'porch':
      return <Porch />
    case 'sharing':
      return <Sharing />
    case 'slots':
      return <Slots />
    case 'settings':
      return <Settings />
    case 'health':
      return <Health />
    case 'privacy':
      return <Privacy />
    case 'notifications':
      return <Notifications />
    case 'account':
      return <Account />
    case 'rules':
      return <Rules />
  }
}

/** Time-driven transitions: rooting, completion, gift expiry and windowsill access. */
function useLifeEvents() {
  const { s, a } = useStore()
  const now = nowOf(s)
  const firstRun = useRef(true)
  useEffect(() => {
    if (!s.onboarded) return
    const ended = s.window.filter((w) => !!w.revokedAt || now >= completedAt(w)).map((w) => w.id)
    if (ended.length) a.releaseWindows(ended, firstRun.current)
    a.expireGiftInvites()
    if (s.moment) return
    const done = s.plants.find((p) => !p.giftPending && isComplete(p, now))
    if (done) return a.patch({ moment: { kind: 'complete', id: done.id }, sheet: null })
    const rooted = s.plants.find((p) => !p.giftPending && !p.rootedSeen && hesitationLeft(p, now) <= 0)
    if (rooted) a.patch({ moment: { kind: 'rooted', id: rooted.id }, sheet: null })
    firstRun.current = false
  }, [now, s.onboarded, s.window, s.plants, s.moment, a])
}

/** The whole of Petalya inside one screen; sized by its container. */
export function Petalya() {
  const { s, a, lang } = useStore()
  const daylight = useDaylight()
  const top = s.stack[s.stack.length - 1]
  /** Internal artwork review route; never exposed in product navigation. */
  const review = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('review')
  /** Internal growth/posture calibration route. */
  const growth = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('growth')
  /** Internal layered-posture route. */
  const layers = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('layers')
  useLifeEvents()

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (s.sheet) a.sheet(null)
      else if (s.stack.length) a.pop()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [s.sheet, s.stack.length, a])

  return (
    <DaylightContext.Provider value={daylight}>
      <div lang={lang === 'zh' ? 'zh-CN' : 'en'} className="relative h-full w-full overflow-hidden bg-paper font-serif text-ink [container-type:size]">
        {layers ? (
          <LayerLab />
        ) : growth ? (
          <GrowthLab />
        ) : review ? (
          <Lab />
        ) : !s.onboarded ? (
          <Onboarding />
        ) : (
          <>
            <div className="absolute inset-0 [container-type:size]" data-active-screen={!top && !s.sheet && !s.moment ? '' : undefined} inert={!!top || !!s.moment}>
              {s.tab === 'garden' ? <GardenSpace key="garden" /> : <WindowSpace key="window" />}
              <TabBar />
            </div>
            {top && (
              <div key={`${s.stack.length}-${top.name}`} className="pt-enter absolute inset-0 z-30 bg-paper [container-type:size]" inert={!!s.moment}>
                <RouteView route={top} />
              </div>
            )}
            {s.moment && <MomentView key={s.moment.kind + s.moment.id} />}
          </>
        )}
        <Sheets />
        <Toast />
      </div>
    </DaylightContext.Provider>
  )
}

/* ——— moments: rooting and natural completion ——— */

function MomentView() {
  const { s, a } = useStore()
  const { t } = useT()
  const m = s.moment!
  const plant = s.plants.find((p) => p.id === m.id)
  const [closing, setClosing] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  if (!plant) return null
  const sp = SPECIES[plant.species]
  const now = nowOf(s)

  if (m.kind === 'rooted') {
    return (
      <div className="absolute inset-0 z-[35] [container-type:size]" style={{ animation: 'pt-fade-in 1.6s ease both' }}>
        <StagePicture species={sp} stage={stageOf(plant, now)} posture={postureOf(plant, s.health)} mist={56}>
          <div className="pt-arrive-late absolute left-8 top-[max(96px,11.5cqh)]">
            <VerticalTitle name={t('正式扎根', 'Rooted')} lines={[t(sp.name), t(sp.stages[stageOf(plant, now)].name)]} />
          </div>
          {/* roots: a slow ink line drawn downward */}
          <span aria-hidden className="absolute bottom-0 left-1/2 w-px origin-top bg-gradient-to-b from-umber/50 to-transparent" style={{ height: '22cqh', animation: 'pt-root 3s ease-out both' }} />
          <div className="pt-arrive-late absolute bottom-[max(48px,6cqh)] left-8 right-8">
            <p className="text-[18px] font-light tracking-[0.2em] text-ink [:lang(en)_&]:tracking-[0.01em]">{t('它扎下了根。', 'It has taken root.')}</p>
            <p className="mt-3 text-[13px] font-light leading-[1.9] tracking-[0.05em] text-ink-soft">
              {t('二十四小时过去，犹豫期已结束。从此刻起，它会陪你走完全程，直至自然完成。', 'Twenty-four hours have passed. From now on it stays with you through its whole life, until it completes.')}
            </p>
            <div className="mt-7">
              <InkButton onClick={() => a.markRooted(plant.id)}>{t('陪它长大', 'Grow with it')}</InkButton>
            </div>
          </div>
        </StagePicture>
      </div>
    )
  }

  return (
    <div className="absolute inset-0 z-[35] overflow-hidden bg-paper [container-type:size]">
      <div
        className="absolute inset-0 transition-all duration-[1400ms] ease-[cubic-bezier(.6,0,.2,1)] [container-type:size]"
        style={{ transform: closing ? 'scale(.46) translateY(-34%)' : 'none', borderRadius: closing ? 24 : 0, overflow: 'hidden', opacity: closing ? 0.85 : 1 }}
      >
        <StagePicture species={sp} stage={sp.stages.length - 1} posture={postureOf(plant, s.health)} complete mist={48}>
          {/* the last swell of light, then stillness */}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(circle at 62% 30%, rgba(255,236,190,.55), rgba(255,236,190,0) 55%)', animation: 'pt-last-light 4s ease-out both' }} />
          <div className={`absolute left-8 top-[max(96px,11.5cqh)] transition-opacity duration-500 ${closing ? 'opacity-0' : 'pt-arrive-late'}`}>
            <VerticalTitle name={t('自然完成', 'Complete')} lines={[t(sp.name), t(dayText(stageOf(plant, now) >= 0 ? Math.round((completedAt(plant) - plant.sownAt) / 86400000) : 0))]} />
          </div>
          <div className={`absolute bottom-[max(48px,6cqh)] left-8 right-8 transition-opacity duration-500 ${closing ? 'opacity-0' : 'pt-arrive-late'}`}>
            <p className="text-[18px] font-light tracking-[0.2em] text-ink [:lang(en)_&]:tracking-[0.01em]">{t('这一轮生长，已经完成。', 'This growth cycle is complete.')}</p>
            <p className="mt-3 text-[13px] font-light leading-[1.9] tracking-[0.05em] text-ink-soft">
              {t('本轮生长记录已保存。', 'The record of this growth cycle has been saved.')}
            </p>
            <div className="mt-7">
              <InkButton
                onClick={() => {
                  setClosing(true)
                  timer.current = window.setTimeout(() => a.archive(plant.id), 1500)
                }}
              >
                {t('查看生命档案', 'View life archive')}
              </InkButton>
            </div>
          </div>
        </StagePicture>
      </div>
      {closing && (
        <p className="absolute inset-x-0 top-[62cqh] text-center text-[12.5px] font-light tracking-[0.4em] text-ink-soft [:lang(en)_&]:tracking-[0.08em]" style={{ animation: 'pt-fade-in .9s ease .3s both' }}>
          {t('正在收入档案', 'Keeping it in the archive')}
        </p>
      )}
    </div>
  )
}

function Toast() {
  const { s, a } = useStore()
  const { t } = useT()
  const key = s.toast?.key
  useEffect(() => {
    if (!key) return
    const id = window.setTimeout(() => a.patch({ toast: null }), 3800)
    return () => window.clearTimeout(id)
  }, [key, a])
  if (!s.toast) return null
  return (
    <div role="status" className="pointer-events-none absolute inset-x-0 bottom-[max(180px,21cqh)] z-50 flex justify-center px-10">
      <p key={key} className="rounded-full bg-paper/90 px-5 py-2.5 text-center text-[12.5px] font-light tracking-[0.12em] text-ink shadow-[0_8px_24px_-12px_rgba(74,52,36,.35)] backdrop-blur [:lang(en)_&]:tracking-[0.02em]" style={{ animation: 'pt-whisper 3.8s ease forwards' }}>
        {t(s.toast.text)}
      </p>
    </div>
  )
}

/* ——— sheets ——— */

function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-5">
      <h2 className="text-[20px] font-light tracking-[0.2em] text-ink [:lang(en)_&]:tracking-[0.01em]">{children}</h2>
      {sub && <p className="mt-2 text-[12.5px] font-light leading-[1.85] tracking-[0.05em] text-ink-soft">{sub}</p>}
    </div>
  )
}

function Quiet({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="pb-3 text-[12.5px] font-light tracking-[0.24em] text-ink-faint transition duration-700 hover:text-ink-soft [:lang(en)_&]:tracking-[0.04em]">
      {children}
    </button>
  )
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-7 flex items-end justify-between gap-4">{children}</div>
}

function Fine({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-[11.5px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint">{children}</p>
}

function SowSheet() {
  const { a } = useStore()
  const { t } = useT()
  const [mode, setMode] = useState<Mode | null>(null)
  return (
    <>
      <Title sub={t('这一季开放向日葵。选一种生长模式。', 'This season the sunflower is open. Choose how it grows.')}>{t('播下一粒向日葵', 'Sow a sunflower')}</Title>
      <ModeChoice species={SPECIES.sunflower} value={mode} onChange={setMode} />
      <Fine>{t('播种后 24 小时内可以收回重新选择；之后正式扎根，直至自然完成。', 'You can take it back within 24 hours; after that it roots until its life completes.')}</Fine>
      <Actions>
        <InkButton disabled={!mode} onClick={() => mode && a.sow(mode)}>
          {t('播下', 'Sow')}
        </InkButton>
        <Quiet onClick={() => a.sheet(null)}>{t('再想想', 'Not yet')}</Quiet>
      </Actions>
    </>
  )
}

function BuySelfSheet({ invite, acceptIncoming }: { invite?: string; acceptIncoming?: boolean }) {
  const { s, a } = useStore()
  const { t } = useT()
  const [phase, setPhase] = useState<'confirm' | 'paying' | 'done'>('confirm')
  const n = capacityOf(s) + (phase === 'done' ? 0 : 1)
  if (phase === 'done') {
    return (
      <>
        <Title sub={t('它永久属于你，可用于在花园中种植新的植物。', 'It is yours forever and can be used to grow another plant in your garden.')}>{t(`第 ${n} 个种植位已为你留好`, `Place ${n} is ready for you`)}</Title>
        <Actions>
          <InkButton onClick={() => a.sheet(null)}>{t('好', 'Done')}</InkButton>
        </Actions>
      </>
    )
  }
  return (
    <>
      <Title sub={invite || acceptIncoming
        ? t('一次购买，永久拥有。添置后会直接接受这株赠花。', 'One-time purchase, yours forever. The gift will be accepted once the place is added.')
        : t('前 2 个种植位永久免费，从第 3 个起，每个种植位单独购买。', 'The first 2 places are free forever; from the 3rd, each is bought once.')}>{invite || acceptIncoming ? t('为这株赠花添一个种植位', 'Add a place for this gift') : t(`添第 ${n} 个种植位`, `Add place ${n}`)}</Title>
      <div className="pt-hair relative flex items-baseline justify-between py-4">
        <span className="text-[14px] font-light tracking-[0.1em] text-ink">{t('一个种植位 · 永久', 'One place · forever')}</span>
        <span className="font-latin text-[20px] text-ink">{t(SLOT_PRICE)}</span>
      </div>
      <Fine>{t('一次购买，永久拥有，不按月续费。示意价格，演示中不会扣费。', 'Bought once, kept forever — no subscription. Illustrative price; nothing is charged in this demo.')}</Fine>
      <Actions>
        <InkButton
          disabled={phase === 'paying'}
          onClick={() => {
            setPhase('paying')
            window.setTimeout(() => {
              a.buy(invite || acceptIncoming ? { invite, acceptIncoming } : undefined)
              setPhase('done')
            }, 900)
          }}
        >
          {phase === 'paying' ? t('正在确认…', 'Confirming…') : t(`确认购买 ${SLOT_PRICE.zh}`, `Buy for ${SLOT_PRICE.en}`)}
        </InkButton>
        <Quiet onClick={() => a.sheet(null)}>{t('取消', 'Cancel')}</Quiet>
      </Actions>
    </>
  )
}

/** Opening an invitation link: 5A with a free place, 5B when full. */
function ReceiveSheet() {
  const { s, a } = useStore()
  const { t } = useT()
  const inv = s.incoming
  if (!inv) return null
  const sp = SPECIES[inv.species]
  const stage = stageOf(inv, inv.arrivedAt)
  const room = hasRoom(s) || !!inv.giftPlace
  const expired = nowOf(s) >= inv.arrivedAt + PORCH
  const name = t(inv.owner.name)
  if (expired) {
    return (
      <>
        <Title sub={t('这份赠花邀请已超过 7 天有效期，植物不会转移。', 'This gift invitation has passed its 7-day validity period. The plant will not be transferred.')}>{t('赠花邀请已过期', 'Gift invitation expired')}</Title>
        <Actions><InkButton onClick={a.expireIncoming}>{t('知道了', 'Got it')}</InkButton></Actions>
      </>
    )
  }
  return (
    <>
      <div className="flex gap-4">
        <StageThumb species={sp} stage={stage} className="aspect-[3/4] w-[84px] shrink-0 rounded-[2px] bg-paper-deep/50" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-light tracking-[0.24em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('一份赠花邀请', 'A gift invitation')}</p>
          <h2 className="mt-1.5 text-[18px] font-light leading-snug tracking-[0.14em] text-ink [:lang(en)_&]:tracking-[0.01em]">{t(`${name}送给你一株${sp.name.zh}`, `${name} sent you a ${sp.name.en.toLowerCase()}`)}</h2>
          <p className="mt-1.5 text-[11.5px] font-light tracking-[0.08em] text-ink-soft">
            {t(sp.name)} · <span className="text-umber">{t(sp.stages[stage].name)}</span>
            {inv.owner.place ? ` · ${t(inv.owner.place)}` : ''}
          </p>
        </div>
      </div>
      <p className="mt-4 text-[11.5px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint">{t(`这株花由 ${name} 亲手养护。接受后，它将成为你的植物，进入你的花园。它现在是${sp.stages[stage].name.zh}状态，之后随着你的身心节律继续生长。`, `${name} has cared for this flower. Once accepted, it becomes yours and joins your garden. It is currently at the ${sp.stages[stage].name.en.toLowerCase()} stage and will continue growing with your own rhythms.`)}</p>

      {room ? (
        <>
          <p className="pt-hair relative mt-4 py-3 text-[12.5px] font-light tracking-[0.06em] text-ink-soft">
            {inv.giftPlace
              ? t('这份赠花附带一个种植位，接受后永久归你所有。', 'This gift includes a permanent planting place for you.')
              : t(`接受后占用 1 个种植位 · 现有 ${usedOf(s)} / ${capacityOf(s)}`, `Accepting uses 1 planting place · ${usedOf(s)} / ${capacityOf(s)} in use`)}
          </p>
          <Actions>
            <InkButton onClick={a.acceptIncoming}>{t('接受赠花', 'Accept Gift')}</InkButton>
            <Quiet onClick={a.porchIncoming}>{t('稍后处理', 'Decide later')}</Quiet>
          </Actions>
          <button type="button" onClick={a.declineIncoming} className="mt-3 text-[11.5px] font-light tracking-[0.16em] text-ink-faint transition hover:text-ink-soft">{t('拒绝赠花', 'Decline gift')}</button>
        </>
      ) : (
        <>
          <p className="mt-4 border-l border-umber/40 pl-3 text-[12.5px] font-light leading-[1.8] tracking-[0.05em] text-ink-soft">
            {t(`你的种植位已满（${usedOf(s)} / ${capacityOf(s)}）。整理花园，或添置一个种植位，就可以接受这株花。`, `Your garden is full (${usedOf(s)} / ${capacityOf(s)}). Make room or add a planting place to accept this gift.`)}
          </p>
          <div className="mt-3">
            <Row label={t(`为这株花添一个种植位 · ${SLOT_PRICE.zh}`, `Add a place for this gift · ${SLOT_PRICE.en}`)} hint={t('一次购买，永久拥有；购买后直接收下这株花。', 'One-time purchase, yours forever; then accept this gift.')} onClick={() => a.sheet({ kind: 'buySelf', acceptIncoming: true })} />
            <Row label={t('前往花园整理种植位', 'Make room in your garden')} hint={t('整理后再回来接受这株花', 'Return to accept the plant once you have made room')} onClick={() => { a.sheet(null); a.setTab('garden') }} />
            <Row label={t('暂放在收到的赠花', 'Keep it in gift invitations')} hint={t('邀请有效期为 7 天，不占用种植位', 'The invitation remains valid for 7 days and uses no place')} onClick={() => a.porchIncoming()} />
            <button type="button" onClick={a.declineIncoming} className="mt-3 text-[11.5px] font-light tracking-[0.16em] text-ink-faint transition hover:text-ink-soft">{t('拒绝赠花', 'Decline gift')}</button>
          </div>
        </>
      )}
    </>
  )
}

function GiftConsentSheet({ plantId }: { plantId: string }) {
  const { s, a } = useStore()
  const { t } = useT()
  const plant = s.plants.find((p) => p.id === plantId)
  if (!plant?.giftOrigin) return null
  const giver = t(plant.giftOrigin.owner.name)
  return (
    <>
      <Title sub={t('分享后，这株花会出现在我的窗台。它将随着你的身心节律生长，让我知道你最近过得怎么样。', 'If you choose to share, this plant will appear on my windowsill. As it grows with your rhythms, it will give me a quiet glimpse of how you have been.')}>
        {t('我送你的花，你愿意让我看看吗？', 'Would you let me see the flower I gave you?')}
      </Title>
      <Fine>{t('接受赠花不等于同意分享。你以后可以开启，也可以随时关闭。', 'Accepting a gift does not mean agreeing to share. You can turn sharing on later or switch it off at any time.')}</Fine>
      <Actions>
        <InkButton onClick={() => a.setGiftShareEnabled(plantId, true)}>{t('愿意分享', 'Share with me')}</InkButton>
        <InkButton onClick={() => a.setGiftShareEnabled(plantId, false)}>{t('暂不分享', 'Not now')}</InkButton>
      </Actions>
      <Fine>{t(`这株花由 ${giver} 赠送。是否分享，由你决定。`, `This plant was gifted by ${giver}. Sharing is entirely your choice.`)}</Fine>
    </>
  )
}
function SheetBody({ sheet }: { sheet: NonNullable<Sheet> }) {
  const { s, a } = useStore()
  const { t } = useT()
  const close = () => a.sheet(null)
  const now = nowOf(s)
  switch (sheet.kind) {
    case 'sow':
      return <SowSheet />
    case 'retract': {
      const plant = s.plants.find((p) => p.id === sheet.id)
      if (!plant) return null
      const left = hesitationLeft(plant, now)
      return (
        <>
          <Title sub={t('犹豫期内收回，不会留下档案，种植位随即空出。你可以重新选择生长模式，再播一粒。', 'Taken back during hesitation, it leaves no archive and frees its place. You can choose a mode again and sow anew.')}>{t('收回这粒种子？', 'Take back this seed?')}</Title>
          <Fine>{left > 0 ? t(`犹豫期还剩 ${leftText(left).zh}`, `${leftText(left).en} of hesitation left`) : t('犹豫期已结束，它已经扎根。', 'Hesitation has ended — it has rooted.')}</Fine>
          <Actions>
            <InkButton disabled={left <= 0} onClick={() => a.retract(plant.id)}>
              {t('收回，重新选择', 'Take it back')}
            </InkButton>
            <Quiet onClick={close}>{t('留下它', 'Keep it')}</Quiet>
          </Actions>
        </>
      )
    }
    case 'composer':
      return <Composer key={sheet.id} id={sheet.id} />
    case 'giftConsent':
      return <GiftConsentSheet plantId={sheet.plantId} />
    case 'closeShare': {
      const plant = s.plants.find((p) => p.id === sheet.plant)
      const invite = plant?.shares.find((x) => x.id === sheet.share)
      if (!plant || !invite) return null
      return (
        <>
          <Title sub={t('撤回后，对方将无法再接受这株花。植物仍留在你的花园，并恢复正常生长。', 'After withdrawal, the recipient can no longer accept this plant. It stays in your garden and resumes growing.')}>
            {t('撤回这份赠花邀请？', 'Withdraw this gift invitation?')}
          </Title>
          <Actions>
            <InkButton onClick={() => a.closeShare(sheet.plant, sheet.share)}>{t('确认撤回', 'Withdraw invitation')}</InkButton>
            <Quiet onClick={close}>{t('暂不撤回', 'Keep invitation')}</Quiet>
          </Actions>
        </>
      )
    }
    case 'receive':
      return <ReceiveSheet />
    case 'removeView': {
      const w = s.window.find((x) => x.id === sheet.id)
      if (!w) return null
      return (
        <>
          <Title sub={t('移除后，这株植物会从你的窗台消失，不影响植物主人的花园，也不会占用或释放你的种植位。', 'Removing it only clears your windowsill. It does not affect the owner’s garden or use/free any planting place.')}>
            {t('从窗台移除这株植物？', 'Remove this plant from your windowsill?')}
          </Title>
          <Actions>
            <InkButton onClick={() => a.removeView(w.id)}>{t('从窗台移除', 'Remove from windowsill')}</InkButton>
            <Quiet onClick={close}>{t('暂时保留', 'Keep it')}</Quiet>
          </Actions>
        </>
      )
    }
    case 'capacity': {
      const inv = sheet.invite ? s.porch.find((i) => i.id === sheet.invite) : undefined
      const isGift = sheet.reason === 'porch'
      const body = isGift
        ? t(`花园已满（${usedOf(s)} / ${capacityOf(s)}）。整理花园，或添置一个种植位后，就可以接受${inv ? '这株花' : '这份赠花'}。`, `Your garden is full (${usedOf(s)} / ${capacityOf(s)}). Make room or add a planting place to accept this gift.`)
        : t('播下新的种子需要一个空着的种植位。正在生长的植物都受保护，不会被移走。', 'Sowing needs a free place. Growing plants are protected and won’t be moved.')
      return (
        <>
          <Title sub={body}>{t(`种植位已满 · ${usedOf(s)} / ${capacityOf(s)}`, `All places taken · ${usedOf(s)} / ${capacityOf(s)}`)}</Title>
          <div className="space-y-0">
            {!isGift && <Row label={t(`添一个种植位 · ${SLOT_PRICE.zh}`, `Add a place · ${SLOT_PRICE.en}`)} hint={t('一次购买，永久拥有', 'Bought once, yours forever')} onClick={() => a.sheet({ kind: 'buySelf' })} />}
            {isGift && !inv?.giftPlace && <Row label={t(`为这株赠花添一个种植位 · ${SLOT_PRICE.zh}`, `Add a place for this gift · ${SLOT_PRICE.en}`)} hint={t('一次购买，永久拥有；购买后直接接受。', 'One-time purchase, yours forever; then accept the gift.')} onClick={() => a.sheet({ kind: 'buySelf', invite: sheet.invite, acceptIncoming: !sheet.invite && !!s.incoming })} />}
            {isGift && s.incoming && <Row label={t('暂放在收到的赠花', 'Keep it in gift invitations')} hint={t('邀请有效期为 7 天，不占用种植位', 'The invitation remains valid for 7 days and uses no place')} onClick={a.porchIncoming} />}
            {isGift && <Row label={t('前往花园整理种植位', 'Make room in your garden')} hint={t('整理后再回来接受这株花', 'Return to accept the plant once you have made room')} onClick={() => { a.sheet(null); a.setTab('garden') }} />}
          </div>
          <Actions>
            <span />
            <Quiet onClick={close}>{isGift ? t('稍后再说', 'Later') : t('以后再说', 'Later')}</Quiet>
          </Actions>
        </>
      )
    }
    case 'buySelf':
      return <BuySelfSheet key={`self-${sheet.invite ?? 'none'}-${sheet.acceptIncoming ? 'incoming' : 'garden'}`} invite={sheet.invite} acceptIncoming={sheet.acceptIncoming} />
    case 'permission': {
      const any = Object.values(s.health.types).some(Boolean)
      return (
        <>
          <Title sub={t('演示版只模拟授权状态，不会连接或读取真实健康数据。', 'The demo only simulates permission status; it does not connect to or read real health data.')}>{t('演示健康链接', 'Demo health link')}</Title>
          {HEALTH_TYPES.map((h) => (
            <Row key={h.id} label={t(h.name)} right={<Toggle label={t(h.name)} on={s.health.types[h.id]} onChange={(v) => a.setHealthType(h.id, v)} />} />
          ))}
          <HealthPromises className="mt-5" />
          <Actions>
            <InkButton disabled={!any} onClick={a.connectHealth}>
              {t('确认演示授权', 'Simulate permission')}
            </InkButton>
            <Quiet onClick={close}>{t('暂不', 'Not now')}</Quiet>
          </Actions>
        </>
      )
    }
    case 'revoke':
      return (
        <>
          <Title sub={t('撤销后会清除本地演示链接状态，植物的生命阶段与相伴天数保持不变，姿态回到舒展。', 'This clears the local demo link state. The plant’s stage and days stay unchanged; its posture returns to Poised.')}>{t('撤销演示链接？', 'Revoke demo link?')}</Title>
          <Actions>
            <InkButton onClick={a.revokeHealth}>{t('撤销', 'Revoke')}</InkButton>
            <Quiet onClick={close}>{t('保留', 'Keep')}</Quiet>
          </Actions>
        </>
      )
  }
}

function Sheets() {
  const { s, a } = useStore()
  const [last, setLast] = useState<NonNullable<Sheet> | null>(null)
  useEffect(() => {
    if (s.sheet) setLast(s.sheet)
  }, [s.sheet])
  const shown = s.sheet ?? last
  return (
    <SheetFrame open={!!s.sheet} onClose={() => a.sheet(null)}>
      {shown && <SheetBody sheet={shown} />}
    </SheetFrame>
  )
}

export { hasRoom }
