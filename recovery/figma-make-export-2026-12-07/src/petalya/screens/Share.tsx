import { useState } from 'react'
import { formatDate, useT } from '../i18n'
import { SLOT_PRICE } from '../lifecycle'
import { InkButton } from '../Scene'
import { artFor, SPECIES } from '../species'
import { useStore, type OwnedPlant, type Share } from '../store'
import { PageHead, PaperGround, Row, Section, Toggle } from '../ui'
import { StageThumb, useLife } from './common'

const LIMIT = 30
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
            <span className="rounded-[2px] border border-umber/45 px-2 py-0.5 text-[10px] tracking-[0.2em] text-umber [:lang(en)_&]:tracking-[0.04em]">{t(`${sp.stages[life.stage].name.zh} · 画作待补`, `${sp.stages[life.stage].name.en} · artwork pending`)}</span>
          </div>
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ivory via-transparent to-transparent" />
        <p className="pt-vertical absolute left-4 top-4 text-[15px] font-light tracking-[0.4em] text-ink [:lang(en)_&]:font-latin [:lang(en)_&]:italic [:lang(en)_&]:tracking-normal">{t(sp.name)}</p>
      </div>
      <figcaption className="flex gap-4 px-5 pb-5 pt-1">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-light tracking-[0.2em] text-umber [:lang(en)_&]:tracking-[0.04em]">{t(sp.stages[life.stage].name)}</p>
          <p className="mt-2 text-[14px] font-light leading-[1.7] tracking-[0.06em] text-ink">“{share.note}”</p>
          <p className="mt-2 text-[11px] font-light tracking-[0.12em] text-ink-soft">
            — {share.signature || t('一位园丁', 'A gardener')} · {formatDate(share.createdAt, lang)}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-center gap-1.5 self-end">
          <Seal seed={share.id} />
          <span className="font-latin text-[10px] italic text-ink-faint">{shareLink(share.id)}</span>
        </div>
      </figcaption>
      {share.gift && <p className="border-t border-dashed border-umber/20 px-5 py-2.5 text-[11px] font-light tracking-[0.12em] text-umber [:lang(en)_&]:tracking-[0.02em]">{t('附赠一个永久种植位', 'A permanent place comes with it')}</p>}
    </figure>
  )
}

/* ——— page 2 · composer (sheet body) ——— */

export function Composer({ id }: { id: string }) {
  const { s, a } = useStore()
  const { t } = useT()
  const plant = s.plants.find((p) => p.id === id)
  const life = useLife(plant ?? { sownAt: 0, mode: 'virtual' })
  const sp = plant ? SPECIES[plant.species] : SPECIES.sunflower
  const [note, setNote] = useState(() => t('邀请重要的人观看你的植物，通过它的生长与姿态，了解你近期的身心状态。', 'I’d like you to see how my plant grows and changes. Its posture offers a quiet glimpse of how I’ve been lately.'))
  const [sig, setSig] = useState(s.signature)
  const [gift, setGift] = useState(false)
  const [confirmGift, setConfirmGift] = useState(false)
  if (!plant) return null
  const ok = note.trim().length > 0
  return (
    <>
      <div className="mb-5 flex items-center gap-4">
        <StageThumb species={sp} stage={life.stage} className="aspect-square w-[52px] shrink-0 rounded-[2px] bg-paper-deep/60" />
        <div>
          <p className="text-[11px] font-light tracking-[0.24em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('分享我的植物', 'Share my plant')}</p>
          <h2 className="mt-1 text-[18px] font-light tracking-[0.18em] text-ink [:lang(en)_&]:tracking-[0.01em]">
            {t(sp.name)} <span className="ml-1 text-[13px] text-umber">{t(sp.stages[life.stage].name)}</span>
          </h2>
          <p className="mt-2 text-[11.5px] font-light leading-[1.8] tracking-[0.04em] text-ink-soft">{t('邀请重要的人观看你的植物，通过它的生长与姿态，了解你近期的身心状态。', 'Invite someone important to view your plant. Its growth and posture offer a quiet glimpse of your recent well-being.')}</p>
        </div>
      </div>

      <label className="block">
        <span className="flex justify-between text-[11px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">
          {t('寄语', 'A few words')}
          <span className={note.length >= LIMIT ? 'text-umber' : ''}>
            {note.length} / {LIMIT}
          </span>
        </span>
        <textarea
          value={note}
          maxLength={LIMIT}
          rows={2}
          onChange={(e) => setNote(e.target.value.slice(0, LIMIT))}
          className="mt-2 w-full resize-none border-b border-ink/15 bg-transparent pb-2 text-[15px] font-light leading-[1.7] tracking-[0.06em] text-ink outline-none transition focus:border-umber/50"
        />
      </label>
      <label className="mt-4 flex items-baseline gap-3">
        <span className="shrink-0 text-[11px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('署名', 'Signed')}</span>
        <input
          value={sig}
          maxLength={10}
          placeholder={t('对方会看到的称呼', 'How they’ll know you')}
          onChange={(e) => setSig(e.target.value)}
          className="min-w-0 flex-1 border-b border-ink/15 bg-transparent pb-1.5 text-[14px] font-light tracking-[0.08em] text-ink outline-none placeholder:text-ink-faint/70 focus:border-umber/50"
        />
      </label>

      <div className="mt-3">
        <Row
          label={t('附赠一个永久种植位', 'Include a permanent place')}
          hint={gift ? t(`${SLOT_PRICE.zh} · 一次购买，对方接收时永久获得`, `${SLOT_PRICE.en} · bought once, theirs forever on accepting`) : t('以防对方接收时种植位已满', 'In case their places are full')}
          right={
            <Toggle
              label={t('附赠种植位', 'Include a place')}
              on={gift}
              onChange={(v) => {
                setGift(v)
                setConfirmGift(false)
              }}
            />
          }
        />
      </div>

      <Fine className="mt-4">{t('对方可以通过植物的生长与姿态感受你的近况，但看不到你的步数、睡眠、心率等具体健康数据或隐私记录。你随时可以关闭这扇窗。', 'Your sleep, activity and heart-rate trends are reflected only through plant posture; specific health data and health records are never shown. You can manage what is shared or close this window at any time.')}</Fine>

      <div className="mt-6 flex items-end justify-between gap-4">
        {gift && !confirmGift ? (
          <InkButton disabled={!ok} onClick={() => setConfirmGift(true)}>
            {t('生成分享邀请', 'Create sharing invitation')}
          </InkButton>
        ) : gift ? (
          <InkButton onClick={() => a.createShare(id, { note: note.trim(), signature: sig.trim(), gift })}>{t(`确认购买 ${SLOT_PRICE.zh} 并生成邀请`, `Buy for ${SLOT_PRICE.en} and create invitation`)}</InkButton>
        ) : (
          <InkButton disabled={!ok} onClick={() => a.createShare(id, { note: note.trim(), signature: sig.trim(), gift })}>
            {t('生成分享邀请', 'Create sharing invitation')}
          </InkButton>
        )}
        <button type="button" onClick={() => a.sheet(null)} className="pb-3 text-[12.5px] font-light tracking-[0.24em] text-ink-faint transition hover:text-ink-soft [:lang(en)_&]:tracking-[0.04em]">
          {t('取消', 'Cancel')}
        </button>
      </div>
      {gift && confirmGift && <Fine className="mt-1">{t('确认后购买一个永久种植位，随这份邀请送出。当前为演示价格，不会实际扣款。', 'Confirming buys one permanent place to send with this invitation. Demo price only. No payment will be taken.')}</Fine>}
    </>
  )
}

/* ——— page 3 · delivery ——— */

export function Delivery({ plantId, shareId }: { plantId: string; shareId: string }) {
  const { s, a } = useStore()
  const { t } = useT()
  const plant = s.plants.find((p) => p.id === plantId)
  const share = plant?.shares.find((x) => x.id === shareId)
  const [emailOpen, setEmailOpen] = useState(false)
  const [email, setEmail] = useState('')
  if (!plant || !share) return null
  const url = `https://${shareLink(share.id)}`
  const copy = () => {
    navigator.clipboard?.writeText(url).catch(() => {})
    a.toast({ zh: '邀请链接已复制', en: 'Invitation link copied' })
  }
  const systemShare = async () => {
    const text = `${share.note} — ${share.signature || ''}`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Petalya', text, url })
      } catch {
        /* dismissed */
      }
    } else copy()
  }
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  return (
    <PaperGround>
      <PageHead title={t('植物分享邀请', 'Plant sharing invitation')} sub={t('收到邀请的人可以通过链接，在自己的窗台观看这株植物。', 'The recipient can open the link to view this plant on their own windowsill.')} />
      <div className="mt-6 px-7">
        <Postcard plant={plant} share={share} />
      </div>
      <div className="mt-7 flex items-end justify-between px-8">
        <InkButton onClick={systemShare}>{t('发送给对方', 'Send it')}</InkButton>
        <button type="button" onClick={copy} className="pb-3 text-[12.5px] font-light tracking-[0.2em] text-ink-soft transition hover:text-ink [:lang(en)_&]:tracking-[0.04em]">
          {t('复制邀请链接', 'Copy link')}
        </button>
      </div>
      <Fine className="mt-1 px-8">{t('通过微信、iMessage、WhatsApp 等发送。', 'Through WeChat, iMessage, WhatsApp and the like.')}</Fine>

      <Section className="mt-8">
        <label className="pt-hair relative block py-3">
          <span className="text-[11px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('备注这扇窗（仅自己可见）', 'Label this window (only you see it)')}</span>
          <input
            value={share.label ?? ''}
            maxLength={16}
            placeholder={t('例如：林夕', 'e.g. Lin Xi')}
            onChange={(e) => a.updateShare(plantId, shareId, { label: e.target.value })}
            className="mt-1.5 w-full bg-transparent text-[14px] font-light tracking-[0.06em] text-ink outline-none placeholder:text-ink-faint/60"
          />
        </label>
        {share.email ? (
          <p className="pt-hair relative py-4 text-[13px] font-light tracking-[0.06em] text-ink-soft">
            <span className="text-umber">{t('已记录邮箱（未发送）', 'Email saved (not sent)')}</span> · {share.email}
          </p>
        ) : !emailOpen ? (
          <Row label={t('邮箱分享（演示）', 'Email sharing (demo)')} tone="quiet" onClick={() => setEmailOpen(true)} />
        ) : (
          <div className="pt-hair relative py-4">
            <p className="text-[13px] font-light tracking-[0.06em] text-ink">{t('邮箱分享（演示）', 'Email sharing (demo)')}</p>
            <div className="mt-3 flex items-end gap-3">
              <input
                type="email"
                value={email}
                autoFocus
                placeholder="name@example.com"
                onChange={(e) => setEmail(e.target.value)}
                className="min-w-0 flex-1 border-b border-ink/15 bg-transparent pb-1.5 font-latin text-[15px] text-ink outline-none placeholder:text-ink-faint/60 focus:border-umber/50"
              />
              <button
                type="button"
                disabled={!validEmail}
                onClick={() => {
                  a.updateShare(plantId, shareId, { email, label: share.label || email })
                  a.toast({ zh: '演示版本尚未发送邮件，请复制邀请链接分享。', en: 'This demo does not send email. Copy the invitation link to share it.' })
                }}
                className="shrink-0 rounded-full border border-umber/40 px-3.5 py-1.5 text-[11.5px] font-light tracking-[0.14em] text-umber transition hover:bg-ochre/10 disabled:opacity-30 [:lang(en)_&]:tracking-[0.02em]"
              >
                {t('记录邮箱（演示）', 'Save email (demo)')}
              </button>
            </div>
          </div>
        )}
      </Section>
      <div className="px-8 pb-[max(40px,5cqh)] pt-8">
        <button type="button" onClick={() => a.push({ name: 'shares', plant: plantId })} className="text-[12px] font-light tracking-[0.2em] text-ink-soft transition hover:text-ink [:lang(en)_&]:tracking-[0.02em]">
          {t(`这株植物已开启 ${plant.shares.length} 扇窗`, `${plant.shares.length} window${plant.shares.length > 1 ? 's' : ''} open on this plant`)}
        </button>
      </div>
    </PaperGround>
  )
}

/* ——— page 4 · open windows on one plant ——— */

export function Shares({ plantId }: { plantId: string }) {
  const { s, a } = useStore()
  const { t, lang } = useT()
  const plant = s.plants.find((p) => p.id === plantId)
  if (!plant) return null
  const sp = SPECIES[plant.species]
  return (
    <PaperGround>
      <PageHead title={t('已开启的窗', 'Open windows')} sub={t(`${sp.name.zh} · 每扇窗只对应一位观看者`, `${sp.name.en} · each window is for one viewer`)} />
      <Section className="mt-6">
        {plant.shares.map((sh) => (
          <div key={sh.id} className="pt-hair relative flex items-center gap-4 py-4">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-light tracking-[0.06em] text-ink">{sh.label || t('未备注的窗', 'Unlabelled window')}</span>
              <span className="mt-1 block text-[11.5px] font-light tracking-[0.06em] text-ink-faint">
                <span className={sh.status === 'accepted' ? 'text-umber' : ''}>{sh.status === 'accepted' ? t('已接收', 'Accepted') : t('尚未接收', 'Not yet accepted')}</span>
                {' · '}
                {t(`${formatDate(sh.createdAt, lang)}开启`, `Opened ${formatDate(sh.createdAt, lang)}`)}
                {sh.gift ? ` · ${t('附赠种植位', 'Place included')}` : ''}
              </span>
            </span>
            {sh.status === 'pending' && (
              <button type="button" onClick={() => a.push({ name: 'delivery', plant: plantId, share: sh.id })} className="shrink-0 text-[11.5px] font-light tracking-[0.12em] text-ink-soft transition hover:text-ink">
                {t('再次发送', 'Resend')}
              </button>
            )}
            <button type="button" onClick={() => a.sheet({ kind: 'closeShare', plant: plantId, share: sh.id })} className="shrink-0 rounded-full border border-ink/15 px-3 py-1 text-[11.5px] font-light tracking-[0.12em] text-ink-soft transition hover:border-umber/40 hover:text-ink [:lang(en)_&]:tracking-[0.02em]">
              {t('关闭此窗', 'Close')}
            </button>
          </div>
        ))}
        {!plant.shares.length && <Fine className="py-6">{t('还没有为它打开任何窗。', 'No windows open on it yet.')}</Fine>}
      </Section>
      <div className="px-8 pb-[max(40px,5cqh)] pt-9">
        <InkButton onClick={() => a.sheet({ kind: 'composer', id: plantId })}>{t('再打开一扇窗', 'Open another window')}</InkButton>
        <Fine className="mt-3">{t('关闭后，对方窗台上的这株植物会停在此刻，并提示已停止分享；对方可随时移除。', 'Once closed, it stops where it is on their window with a quiet note; they can remove it whenever they like.')}</Fine>
      </div>
    </PaperGround>
  )
}

