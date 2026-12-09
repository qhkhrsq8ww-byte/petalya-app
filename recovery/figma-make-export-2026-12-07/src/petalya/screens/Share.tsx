import { useState } from 'react'
import { formatDate, useT } from '../i18n'
import { InkButton } from '../Scene'
import { artFor, SPECIES } from '../species'
import { useStore, type OwnedPlant, type Share } from '../store'
import { PageHead, PaperGround, Section } from '../ui'
import { StageThumb, useLife } from './common'

export const shareLink = (id: string) => `petalya.app/w/${id.slice(-6)}`

function Fine({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-[11.5px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint ${className}`}>{children}</p>
}

/** A seal-like square pattern derived from the link — stands in for the real QR code. */
function Seal({ seed, size = 64 }: { seed: string; size?: number }) {
  const n = 11
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const cells: [number, number][] = []
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const corner = (x < 3 && y < 3) || (x > n - 4 && y < 3) || (x < 3 && y > n - 4)
      h = (h * 1103515245 + 12345) >>> 0
      if (corner ? x % 2 === 0 || y % 2 === 0 : (h >> 16) % 3 === 0) cells.push([x, y])
    }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} aria-label="QR" className="text-umber">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="0.92" height="0.92" fill="currentColor" opacity="0.85" />
      ))}
    </svg>
  )
}

/** The postcard a share travels as: picture, stage, a short note and its own link. */
export function Postcard({ plant, share }: { plant: OwnedPlant; share: Share }) {
  const { t, lang } = useT()
  const life = useLife(plant)
  const sp = SPECIES[plant.species]
  const art = artFor(sp, life.stage)
  return (
    <figure className="relative overflow-hidden rounded-[4px] bg-ivory shadow-[0_24px_40px_-26px_rgba(74,52,36,.55),0_0_0_1px_rgba(110,74,46,.08)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-paper-deep/60">
        {art ? (
          <img src={art.cutout} alt="" className="absolute left-1/2 top-[-6%] h-[150%] max-w-none -translate-x-[42%]" />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <span className="rounded-[2px] border border-umber/45 px-2 py-0.5 text-[10px] tracking-[0.2em] text-umber">{t('画作待补', 'Artwork pending')}</span>
          </div>
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ivory via-transparent to-transparent" />
        <p className="pt-vertical absolute left-4 top-4 text-[15px] font-light tracking-[0.4em] text-ink [:lang(en)_&]:font-latin [:lang(en)_&]:italic [:lang(en)_&]:tracking-normal">{t(sp.name)}</p>
      </div>
      <figcaption className="flex gap-4 px-5 pb-5 pt-1">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-light tracking-[0.2em] text-umber [:lang(en)_&]:tracking-[0.04em]">{t(sp.stages[life.stage].name)}</p>
          <p className="mt-2 text-[14px] font-light leading-[1.7] tracking-[0.06em] text-ink">{t('这株花由你亲手养护。接受后，它将进入对方的花园，继续随着对方的身心节律生长。', 'A plant you have cared for. Once accepted, it will join their garden and continue growing with their own rhythms.')}</p>
          <p className="mt-2 text-[11px] font-light tracking-[0.12em] text-ink-soft">— {share.signature || t('一位园丁', 'A gardener')} · {formatDate(share.createdAt, lang)}</p>
        </div>
        <div className="flex shrink-0 flex-col items-center gap-1.5 self-end">
          <Seal seed={share.id} />
          <span className="font-latin text-[10px] italic text-ink-faint">{shareLink(share.id)}</span>
        </div>
      </figcaption>
    </figure>
  )
}

export function Composer({ id }: { id: string }) {
  const { s, a } = useStore()
  const { t } = useT()
  const plant = s.plants.find((p) => p.id === id)
  const life = useLife(plant ?? { sownAt: 0, mode: 'virtual' })
  const sp = plant ? SPECIES[plant.species] : SPECIES.sunflower
  const [sig, setSig] = useState(s.signature)
  if (!plant || plant.giftPending || plant.giftOrigin) return null
  return (
    <>
      <div className="mb-5 flex items-center gap-4">
        <StageThumb species={sp} stage={life.stage} className="aspect-square w-[52px] shrink-0 rounded-[2px] bg-paper-deep/60" />
        <div>
          <p className="text-[11px] font-light tracking-[0.24em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('赠送这株植物', 'Gift this plant')}</p>
          <h2 className="mt-1 text-[18px] font-light tracking-[0.18em] text-ink [:lang(en)_&]:tracking-[0.01em]">{t(sp.name)} <span className="ml-1 text-[13px] text-umber">{t(sp.stages[life.stage].name)}</span></h2>
        </div>
      </div>
      <p className="text-[13px] font-light leading-[1.9] tracking-[0.05em] text-ink-soft">{t('把自己养护过的植物，送给一位重要的人。对方接受后，这株植物会进入对方的花园，继续随着对方的身心节律生长。', 'Give a plant you have cared for to someone important. Once accepted, it becomes part of their garden and continues growing with their own rhythms.')}</p>
      <label className="mt-5 flex items-baseline gap-3">
        <span className="shrink-0 text-[11px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('赠送署名', 'Your name')}</span>
        <input value={sig} maxLength={10} placeholder={t('对方会看到的称呼', 'How they will know you')} onChange={(e) => setSig(e.target.value)} className="min-w-0 flex-1 border-b border-ink/15 bg-transparent pb-1.5 text-[14px] font-light tracking-[0.08em] text-ink outline-none placeholder:text-ink-faint/70 focus:border-umber/50" />
      </label>
      <Fine className="mt-5">{t('赠花邀请有效期为 7 天。对方接受前，你可以随时撤回；等待期间，这株植物会停留在赠出时的阶段和姿态。', 'The gift invitation is valid for 7 days. You can withdraw it at any time before it is accepted; while waiting, the plant stays at the stage and posture it had when gifted.')}</Fine>
      <div className="mt-6 flex items-end justify-between gap-4">
        <InkButton disabled={!sig.trim()} onClick={() => a.createShare(id, { note: '', signature: sig.trim(), gift: true })}>{t('生成赠花邀请', 'Create gift invitation')}</InkButton>
        <button type="button" onClick={() => a.sheet(null)} className="pb-3 text-[12.5px] font-light tracking-[0.24em] text-ink-faint transition hover:text-ink-soft [:lang(en)_&]:tracking-[0.04em]">{t('取消', 'Cancel')}</button>
      </div>
    </>
  )
}

export function Delivery({ plantId, shareId }: { plantId: string; shareId: string }) {
  const { s, a } = useStore()
  const { t } = useT()
  const plant = s.plants.find((p) => p.id === plantId)
  const share = plant?.shares.find((x) => x.id === shareId)
  if (!plant || !share) return null
  const url = `https://${shareLink(share.id)}`
  const copy = () => {
    navigator.clipboard?.writeText(url).catch(() => {})
    a.toast({ zh: '赠花邀请链接已复制', en: 'Gift invitation link copied' })
  }
  const systemShare = async () => {
    const text = t(`${share.signature || '一位朋友'}送你一株${SPECIES[plant.species].name.zh}，接受后它会进入你的花园。`, `${share.signature || 'A friend'} is gifting you a ${SPECIES[plant.species].name.en.toLowerCase()}. Accept it to add it to your garden.`)
    if (navigator.share) {
      try { await navigator.share({ title: 'Petalya · Gift', text, url }) } catch { /* dismissed */ }
    } else copy()
  }
  return (
    <PaperGround>
      <PageHead title={t('赠花邀请', 'Gift invitation')} sub={t('把亲手养护的植物，送给一位重要的人。', 'Send a plant you have cared for to someone important.')} />
      <div className="mt-6 px-7"><Postcard plant={plant} share={share} /></div>
      <div className="mt-7 flex items-end justify-between px-8">
        <InkButton onClick={systemShare}>{t('发送给对方', 'Send it')}</InkButton>
        <button type="button" onClick={copy} className="pb-3 text-[12.5px] font-light tracking-[0.2em] text-ink-soft transition hover:text-ink [:lang(en)_&]:tracking-[0.04em]">{t('复制邀请链接', 'Copy link')}</button>
      </div>
      <Fine className="mt-1 px-8">{t('通过微信、iMessage、WhatsApp 等发送。对方有 7 天时间决定是否接受。', 'Send through WeChat, iMessage, WhatsApp and more. They have 7 days to decide.')}</Fine>
      <Section className="mt-8">
        <label className="pt-hair relative block py-3">
          <span className="text-[11px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('收花人备注（仅自己可见）', 'Recipient label (only you see it)')}</span>
          <input value={share.label ?? ''} maxLength={16} placeholder={t('例如：林夕', 'e.g. Lin Xi')} onChange={(e) => a.updateShare(plantId, shareId, { label: e.target.value })} className="mt-1.5 w-full bg-transparent text-[14px] font-light tracking-[0.06em] text-ink outline-none placeholder:text-ink-faint/60" />
        </label>
      </Section>
      <div className="px-8 pb-[max(40px,5cqh)] pt-8">
        <button type="button" onClick={() => a.push({ name: 'shares', plant: plantId })} className="text-[12px] font-light tracking-[0.2em] text-ink-soft transition hover:text-ink [:lang(en)_&]:tracking-[0.02em]">{t('查看赠花邀请状态', 'View gift invitation status')}</button>
        <Fine className="mt-3">{t('对方接受前，你可以在赠花管理中撤回。接受后，这株植物将从你的花园移出。', 'You can withdraw the invitation before it is accepted. Once accepted, the plant leaves your garden.')}</Fine>
      </div>
    </PaperGround>
  )
}

export function Shares({ plantId }: { plantId: string }) {
  const { s, a } = useStore()
  const { t, lang } = useT()
  const plant = s.plants.find((p) => p.id === plantId)
  if (!plant) return null
  const pending = plant.shares.filter((sh) => sh.status === 'pending')
  return (
    <PaperGround>
      <PageHead title={t('赠花管理', 'Gift management')} sub={t('赠出前可以撤回；对方接受后，植物将离开你的花园。', 'You can withdraw before acceptance. Once accepted, the plant leaves your garden.')} />
      <Section className="mt-6">
        {pending.map((sh) => (
          <div key={sh.id} className="pt-hair relative flex items-center gap-4 py-4">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-light tracking-[0.06em] text-ink">{sh.label || t('等待对方接受', 'Awaiting acceptance')}</span>
              <span className="mt-1 block text-[11.5px] font-light tracking-[0.06em] text-ink-faint">{t(`${formatDate(sh.createdAt, lang)}发出 · 7 天有效`, `Sent ${formatDate(sh.createdAt, lang)} · valid for 7 days`)}</span>
            </span>
            <button type="button" onClick={() => a.push({ name: 'delivery', plant: plantId, share: sh.id })} className="shrink-0 text-[11.5px] font-light tracking-[0.12em] text-ink-soft transition hover:text-ink">{t('查看链接', 'View link')}</button>
            <button type="button" onClick={() => a.sheet({ kind: 'closeShare', plant: plantId, share: sh.id })} className="shrink-0 rounded-full border border-ink/15 px-3 py-1 text-[11.5px] font-light tracking-[0.12em] text-ink-soft transition hover:border-umber/40 hover:text-ink [:lang(en)_&]:tracking-[0.02em]">{t('撤回赠花', 'Withdraw')}</button>
          </div>
        ))}
        {!pending.length && <Fine className="py-6">{t('目前没有待处理的赠花邀请。', 'No pending gift invitations.')}</Fine>}
      </Section>
      {pending.length === 0 && !plant.giftOrigin && (
        <div className="px-8 pb-[max(40px,5cqh)] pt-9">
          <InkButton onClick={() => a.sheet({ kind: 'composer', id: plantId })}>{t('赠送这株植物', 'Gift this plant')}</InkButton>
        </div>
      )}
    </PaperGround>
  )
}
