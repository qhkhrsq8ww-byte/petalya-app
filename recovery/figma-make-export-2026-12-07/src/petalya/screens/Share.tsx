import { useState } from 'react'
import { formatDate, useT } from '../i18n'
import { DAY, SLOT_PRICE } from '../lifecycle'
import { InkButton } from '../Scene'
import { SPECIES } from '../species'
import { useStore } from '../store'
import { PageHead, PaperGround, Row, Section } from '../ui'
import { StageThumb, useLife } from './common'

function Fine({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-[11.5px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint ${className}`}>{children}</p>
}

function Quiet({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="pb-3 text-[12.5px] font-light tracking-[0.2em] text-ink-soft transition hover:text-ink [:lang(en)_&]:tracking-[0.04em]">{children}</button>
}

export function Composer({ id }: { id: string }) {
  const { s, a } = useStore()
  const { t } = useT()
  const [recipient, setRecipient] = useState('')
  const [giftPlace, setGiftPlace] = useState(false)
  const plant = s.plants.find((p) => p.id === id)
  const life = useLife(plant ?? { sownAt: 0, mode: 'natural' }, plant?.giftPending?.sentAt)
  if (!plant || plant.giftPending) return null
  const sp = SPECIES[plant.species]
  return (
    <>
      <div className="mb-5 flex items-center gap-4">
        <StageThumb species={sp} stage={life.stage} posture={plant.posture} className="aspect-square w-[64px] shrink-0 rounded-[2px] bg-paper-deep/60" />
        <div>
          <p className="text-[11px] font-light tracking-[0.24em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('赠送这株植物', 'Gift this plant')}</p>
          <h2 className="mt-1 text-[18px] font-light tracking-[0.18em] text-ink [:lang(en)_&]:tracking-[0.01em]">{t(sp.name)} <span className="ml-1 text-[13px] text-umber">{t(sp.stages[life.stage].name)}</span></h2>
        </div>
      </div>
      <p className="text-[13px] font-light leading-[1.9] tracking-[0.06em] text-ink-soft">
        {t('把自己养护过的植物，送给一位重要的人。对方接受后，这株植物将成为对方的植物，进入对方的花园，保留赠出时的生长阶段和姿态，之后随着对方的身心节律继续生长。', 'Give a plant you have cared for to someone important. Once accepted, it becomes theirs and joins their garden, keeping the growth stage and posture it had when gifted before continuing with their own rhythms.')}
      </p>
      <label className="mt-6 block">
        <span className="text-[11px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('送给谁（选填）', 'Recipient (optional)')}</span>
        <input value={recipient} maxLength={20} onChange={(e) => setRecipient(e.target.value)} placeholder={t('填写对方称呼', 'Add a name')} className="mt-2 w-full border-b border-ink/15 bg-transparent pb-2 text-[14px] font-light tracking-[0.08em] text-ink outline-none placeholder:text-ink-faint/60 focus:border-umber/50" />
      </label>
      <Section className="mt-6">
        <Row label={t('邀请有效期', 'Invitation valid for')} value={t('7 天', '7 days')} />
        <Row label={t('接受前', 'Before acceptance')} hint={t('你可以撤回；植物仍留在你的花园，并暂停生长。', 'You can withdraw it. The plant stays in your garden and pauses its growth.')} />
        <Row label={t('接受后', 'After acceptance')} hint={t('植物转入对方花园，你的种植位随之释放。', 'The plant moves to their garden and your planting place is freed.')} />
      </Section>
      <button
        type="button"
        aria-pressed={giftPlace}
        onClick={() => setGiftPlace((value) => !value)}
        className="pt-hair relative mt-6 flex w-full items-center gap-3 py-4 text-left transition-colors duration-500 hover:bg-paper-deep/20"
      >
        <span className={`grid h-4 w-4 shrink-0 place-items-center border transition-colors duration-500 ${giftPlace ? 'border-umber' : 'border-ink/25'}`}>
          {giftPlace && <span className="h-1.5 w-1.5 bg-umber" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-light tracking-[0.08em] text-ink">{t('同时为对方添一个种植位', 'Add a planting place for them')}</span>
          <span className="mt-1 block text-[11.5px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint">{t('对方接受赠花后，这个种植位永久归对方所有。', 'The place becomes theirs permanently when they accept the gift.')}</span>
        </span>
        <span className="shrink-0 font-latin text-[17px] font-light text-ink">{t(SLOT_PRICE)}</span>
      </button>
      <Fine>{t('演示版仅模拟购买，不会真实扣费。邀请撤回或过期时，赠礼状态会标记为退回。', 'This demo simulates the purchase only. No real payment is taken; withdrawn or expired gifts are marked as refunded.')}</Fine>
      <Fine className="mt-5">{t('赠送的是植物，不是健康数据。对方是否愿意在窗台与你分享，由对方收下后单独决定。', 'You are giving the plant, not health data. The recipient decides separately whether to share it with you on their windowsill.')}</Fine>
      <div className="mt-7 flex items-end justify-between gap-4">
        <InkButton onClick={() => a.createGiftInvite(id, recipient, giftPlace)}>{t(giftPlace ? `确认赠花 · ${SLOT_PRICE.zh}` : '生成赠花邀请', giftPlace ? `Gift + place · ${SLOT_PRICE.en}` : 'Create gift invitation')}</InkButton>
        <Quiet onClick={() => a.sheet(null)}>{t('取消', 'Cancel')}</Quiet>
      </div>
    </>
  )
}

export function Delivery({ plantId, shareId }: { plantId: string; shareId: string }) {
  const { s, a } = useStore()
  const { t, lang } = useT()
  const plant = s.plants.find((p) => p.id === plantId)
  const share = plant?.shares.find((x) => x.id === shareId)
  if (!plant || !share || !plant.giftPending || plant.giftPending.shareId !== shareId) return null
  const sp = SPECIES[plant.species]
  const stage = share.stage ?? plant.giftPending.stage
  const posture = share.posture ?? plant.giftPending.posture
  const expiresAt = share.expiresAt ?? share.createdAt + 7 * DAY
  const expired = s.tick + s.offset >= expiresAt
  const url = `https://petalya.app/gift/${share.id}`
  const copy = () => {
    navigator.clipboard?.writeText(url).catch(() => {})
    a.toast({ zh: '赠花邀请链接已复制', en: 'Gift invitation link copied' })
  }
  const send = async () => {
    const message = t('我想送你一株向日葵。收下后，它会进入你的花园，继续随着你的身心节律生长。', 'I’d love to give you a sunflower. Once accepted, it will join your garden and grow with your own rhythms.') + (share.signature.trim() ? ` — ${share.signature.trim()}` : '')
    if (navigator.share) {
      try { await navigator.share({ title: 'Petalya · Gift a plant', text: message, url }) } catch { /* dismissed */ }
    } else copy()
  }
  return (
    <PaperGround>
      <PageHead title={t('赠花邀请', 'Gift invitation')} sub={t(`送给 ${share.label || '一位重要的人'} · 有效期 7 天`, `For ${share.label || 'someone important'} · valid for 7 days`)} />
      <div className="mt-6 flex items-center gap-5 px-8">
        <StageThumb species={sp} stage={stage} posture={posture} className="aspect-square w-[112px] shrink-0 rounded-[2px] bg-paper-deep/60" />
        <div>
          <p className="text-[18px] font-light tracking-[0.16em] text-ink">{t(sp.name)}</p>
          <p className="mt-2 text-[12px] font-light tracking-[0.1em] text-umber">{t(sp.stages[stage]?.name ?? sp.stages[0].name)}</p>
          <p className="mt-2 text-[11px] font-light tracking-[0.06em] text-ink-faint">{formatDate(share.createdAt, lang)}</p>
        </div>
      </div>
      <Section className="mt-7">
        <p className="text-[13px] font-light leading-[1.9] tracking-[0.06em] text-ink-soft">{t('这株花由你亲手养护。对方接受后，它将成为对方的植物，进入对方的花园，并保留此刻的生长阶段和姿态。', 'This plant has been cared for by you. Once accepted, it becomes theirs and joins their garden, keeping its current growth stage and posture.')}</p>
        <Fine className="mt-3">{expired ? t('邀请已过期。植物仍在你的花园。', 'This invitation has expired. The plant remains in your garden.') : t('待接受 · 邀请有效期至 ' + formatDate(expiresAt, lang), 'Awaiting acceptance · expires ' + formatDate(expiresAt, lang))}</Fine>
      </Section>
      {!expired && <div className="mt-7 flex items-end justify-between px-8"><InkButton onClick={send}>{t('发送给对方', 'Send invitation')}</InkButton><button type="button" onClick={copy} className="pb-3 text-[12.5px] font-light tracking-[0.2em] text-ink-soft transition hover:text-ink [:lang(en)_&]:tracking-[0.04em]">{t('复制邀请链接', 'Copy link')}</button></div>}
      {share.giftPlace && <Fine className="mt-2 px-8">{t('已为对方添置一个种植位 · 接受后永久归对方所有。', 'A planting place has been added for them · it becomes theirs after acceptance.')}</Fine>}
      <Fine className="mt-2 px-8">{t('通过微信、iMessage、WhatsApp 等发送。当前演示版尚未接入跨账号同步。', 'Send via WeChat, iMessage, WhatsApp and more. Cross-account sync is not yet connected in this demo.')}</Fine>
      <div className="px-8 pb-[max(40px,5cqh)] pt-8"><Row label={t('撤回赠花邀请', 'Withdraw gift invitation')} hint={t('撤回后，植物留在你的花园并恢复生长。', 'The plant stays in your garden and resumes growing.')} tone="quiet" onClick={() => a.sheet({ kind: 'closeShare', plant: plantId, share: shareId })} /></div>
    </PaperGround>
  )
}

export function Shares({ plantId }: { plantId: string }) {
  const { s, a } = useStore()
  const { t, lang } = useT()
  const plant = s.plants.find((p) => p.id === plantId)
  if (!plant) return null
  const invitations = plant.shares.filter((sh) => sh.gift && sh.status === 'pending')
  return (
    <PaperGround>
      <PageHead title={t('赠花邀请', 'Gift invitations')} sub={t('接受前，植物仍属于你。', 'The plant remains yours until accepted.')} />
      <Section className="mt-6">
        {invitations.map((sh) => <div key={sh.id} className="pt-hair relative flex items-center gap-4 py-4"><span className="min-w-0 flex-1"><span className="block text-[15px] font-light tracking-[0.06em] text-ink">{t(SPECIES[plant.species].name)}</span><span className="mt-1 block text-[11.5px] font-light tracking-[0.06em] text-ink-faint">{t('待接受', 'Awaiting acceptance')} · {formatDate(sh.createdAt, lang)}</span></span><button type="button" onClick={() => a.push({ name: 'delivery', plant: plantId, share: sh.id })} className="shrink-0 text-[11.5px] font-light tracking-[0.12em] text-ink-soft hover:text-ink">{t('查看', 'View')}</button></div>)}
        {!invitations.length && <Fine className="py-6">{t('目前没有待接受的赠花邀请。', 'No pending gift invitations.')}</Fine>}
      </Section>
      <div className="px-8 pb-[max(40px,5cqh)] pt-9"><Fine>{t('赠花邀请有效期为 7 天。接受后，植物从你的花园移出；拒绝、撤回或过期后，植物继续留在你的花园。', 'Gift invitations last 7 days. Once accepted, the plant leaves your garden. If declined, withdrawn or expired, it remains yours.')}</Fine></div>
    </PaperGround>
  )
}
