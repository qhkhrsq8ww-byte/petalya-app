import { formatDate, useT } from '../i18n'
import { FREE_SLOTS, HOUR, leftText, PORCH, SLOT_PRICE, stageOf } from '../lifecycle'
import { InkButton } from '../Scene'
import { StageThumb } from './common'
import { SPECIES } from '../species'
import { capacityOf, hasRoom, useNow, usedOf, useStore, type Invite } from '../store'
import { PageHead, PaperGround, Section } from '../ui'

/* ——— Received invitations · 收到的邀请 ——— */

function InviteCard({ inv }: { inv: Invite }) {
  const { a } = useStore()
  const { t } = useT()
  const now = useNow()
  const sp = SPECIES[inv.species]
  const left = inv.arrivedAt + PORCH - now
  const expired = left <= 0
  const name = t(inv.owner.name)
  const nameGap = /[A-Za-z]/.test(name) ? ' ' : ''
  const hoursLeft = Math.max(0, Math.ceil(left / HOUR))
  // a still preview of the plant as it was when sent — no breath, no sway
  const stage = stageOf(inv, inv.arrivedAt)

  if (expired) {
    return (
      <article className="relative overflow-hidden rounded-[3px] border border-dashed border-ink/15 px-5 py-5" style={{ animation: 'pt-fade-in 1.4s ease both' }}>
        <div className="flex gap-4 opacity-40 blur-[0.4px]">
          <StageThumb species={sp} stage={stage} className="aspect-square w-[64px] shrink-0 rounded-[2px] bg-paper-deep/40 grayscale-[.6]" />
          <div className="min-w-0">
            <p className="text-[14px] font-light tracking-[0.14em] text-ink [:lang(en)_&]:tracking-[0.02em]">{t(`${name}的${sp.name.zh}`, `${name}’s ${sp.name.en.toLowerCase()}`)}</p>
            <p className="mt-1 text-[11px] font-light text-ink-faint">{t('7 天已过', '7 days have passed')}</p>
          </div>
        </div>
        <p className="mt-4 text-[12.5px] font-light leading-[1.8] tracking-[0.06em] text-ink-soft">{t('这份邀请已随风散去。它没有占用你的种植位，也不会打扰主人的植物。', 'This invitation has drifted away. It used none of your places and leaves its owner’s plant untouched.')}</p>
        <button type="button" onClick={() => a.dismissInvite(inv.id)} className="mt-2 py-1 text-[12px] font-light tracking-[0.24em] text-ink-faint transition hover:text-ink [:lang(en)_&]:tracking-[0.04em]">
          {t('知道了', 'Let it go')}
        </button>
      </article>
    )
  }

  return (
    <article className="relative rounded-[3px] bg-ivory/70 px-5 pb-4 pt-5 shadow-[0_14px_30px_-22px_rgba(74,52,36,.45)]" style={{ animation: 'pt-fade-in 1s ease both' }}>
      <div className="flex gap-4">
        <StageThumb species={sp} stage={stage} className="aspect-[3/4] w-[78px] shrink-0 rounded-[2px] bg-paper-deep/50" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('收到的赠花', 'Gift invitation')}</p>
          <p className="mt-1.5 text-[15px] font-light leading-snug tracking-[0.12em] text-ink [:lang(en)_&]:tracking-[0.01em]">
            {t(`${name}${nameGap}送给你一株${sp.name.zh}`, `${name} sent you a ${sp.name.en.toLowerCase()}`)}
          </p>
          <p className="mt-1.5 text-[11px] font-light tracking-[0.08em] text-ink-soft">
            <span className="text-umber">{t(sp.stages[stage].name)}</span> · {t(`${formatDate(inv.arrivedAt, 'zh')} 送达`, `Arrived ${formatDate(inv.arrivedAt, 'en')}`)}
          </p>
        </div>
      </div>
      
      <p className="mt-4 text-[13px] font-light leading-[1.8] tracking-[0.06em] text-ink">{t(`这株花由 ${name} 亲手养护。接受后，它将成为你的植物，进入你的花园。它现在是${sp.stages[stage].name.zh}状态，之后随着你的身心节律继续生长。`, `${name} has cared for this flower. Once accepted, it becomes yours and joins your garden. It is currently at the ${sp.stages[stage].name.en.toLowerCase()} stage and will continue growing with your own rhythms.`)}</p>
      {inv.giftPlace && <p className="mt-3 text-[11.5px] font-light tracking-[0.06em] text-umber">{t('这份赠花附带一个种植位 · 接受后永久归你', 'This gift includes a planting place · yours forever after acceptance')}</p>}
      <div className="mt-4 flex items-center gap-3">
        <span className="relative h-px flex-1 bg-ink/10">
          <span className="absolute inset-y-0 left-0 bg-umber/50" style={{ width: `${(left / PORCH) * 100}%` }} />
        </span>
        <span className="shrink-0 text-[10.5px] font-light tracking-[0.12em] text-ink-faint">{t(hoursLeft > 36 ? `还剩 ${Math.floor(hoursLeft / 24)} 天 ${hoursLeft % 24} 小时` : `还剩 ${leftText(left).zh}`, hoursLeft > 36 ? `${Math.floor(hoursLeft / 24)} days ${hoursLeft % 24} h left` : `${leftText(left).en} left`)}</span>
      </div>
      <div className="mt-3 flex items-end justify-between">
        <InkButton className="!text-[13.5px]" onClick={() => a.welcome(inv.id)}>
          {t('接受赠花', 'Accept Gift')}
        </InkButton>
        <button type="button" onClick={() => a.declineInvite(inv.id)} className="pb-3 text-[12px] font-light tracking-[0.22em] text-ink-faint transition hover:text-ink-soft [:lang(en)_&]:tracking-[0.04em]">
          {t('拒绝赠花', 'Decline gift')}
        </button>
      </div>
    </article>
  )
}

export function Porch() {
  const { s } = useStore()
  const { t } = useT()
  const room = hasRoom(s)
  return (
    <PaperGround>
      <PageHead title={t('收到的邀请', 'Received invitations')} sub={t('赠花邀请将在这里保留 7 天。', 'Gift invitations stay here for 7 days.')} />
      <Section className="mt-6">
        <p className="text-[12.5px] font-light leading-[1.9] tracking-[0.04em] text-ink-soft">
          {t('接受后，植物会进入你的花园。没有空位时，可以整理花园或添置一个种植位；如果赠花附带种植位，也可以直接接受。邀请将在 7 天后失效。', 'Once accepted, the plant joins your garden. If you have no free place, make room or add one; gifts that include a place can be accepted directly. Invitations expire after 7 days.')}
        </p>
        <p className="mt-3 text-[11.5px] font-light tracking-[0.1em] text-ink-faint [:lang(en)_&]:tracking-[0.02em]">
          {room ? t(`现在有空位 · ${usedOf(s)} / ${capacityOf(s)}`, `A place is free · ${usedOf(s)} / ${capacityOf(s)}`) : t(`种植位已满 · ${usedOf(s)} / ${capacityOf(s)} · 附带种植位的赠花仍可接受`, `All places taken · ${usedOf(s)} / ${capacityOf(s)} · gifts with a place can still be accepted`)}
        </p>
      </Section>
      <div className="mt-7 space-y-5 px-6 pb-[max(40px,5cqh)]">
        {s.porch.length ? (
          s.porch.map((inv) => <InviteCard key={inv.id} inv={inv} />)
        ) : (
          <p className="px-2 py-10 text-center text-[13px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.02em]">{t('暂时没有收到赠花', 'No gift invitations yet')}</p>
        )}
      </div>
    </PaperGround>
  )
}

/* ——— planting places ——— */

export function Slots() {
  const { s, a } = useStore()
  const { t, lang } = useT()
  const cap = capacityOf(s)
  const occupants = [
    ...s.plants.map((p) => ({ key: p.id, label: t('自家 · 向日葵', 'Mine · sunflower'), kind: 'mine' as const })),

  ]
  const slots = Array.from({ length: Math.max(cap, occupants.length) }, (_, i) => ({ i, who: occupants[i], free: i < FREE_SLOTS }))
  const bought = s.purchases.filter((p) => p.for === 'me')
  const giftedPlaces = s.purchases.filter((p) => p.for === 'gift')
  const boughtCount = bought.length
  return (
    <PaperGround>
      <PageHead title={t('种植位', 'Planting places')} sub={t(`已有植物 ${usedOf(s)} / ${cap} · 仅计算花园植物`, `Plants ${usedOf(s)} / ${cap} · garden plants only`)} />
      <Section className="mt-8">
        <ol className="grid grid-cols-3 gap-3">
          {slots.map(({ i, who, free }) => (
            <li key={i} className={`relative flex aspect-[3/4] flex-col justify-between rounded-[3px] p-3 ${who ? 'bg-ivory/80 shadow-[0_10px_24px_-18px_rgba(74,52,36,.5)]' : 'border border-dashed border-ink/20'}`}>
              <span className="text-[10px] font-light tracking-[0.2em] text-ink-faint">{lang === 'zh' ? `第${'一二三四五六七八九十'[i] ?? i + 1}位` : `No. ${i + 1}`}</span>
              {who ? (
                <span className={`whitespace-nowrap text-[10.5px] font-light leading-snug tracking-[0.04em] ${who.kind === 'mine' ? 'text-umber' : 'text-ink-soft'}`}>{who.label}</span>
              ) : (
                <span className="text-[11.5px] font-light tracking-[0.1em] text-ink-faint">{t(free ? '空着' : '待种植', free ? 'Free' : 'Owned · empty')}</span>
              )}
              <span className="text-[9.5px] font-light tracking-[0.16em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{free ? t('永久免费', 'Free forever') : i < FREE_SLOTS + boughtCount ? t('已购 · 永久', 'Owned forever') : t('赠花所得 · 永久', 'Gifted · forever')}</span>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => a.sheet({ kind: 'buySelf' })} className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-[3px] border border-dashed border-umber/35 text-umber transition hover:bg-ochre/5">
              <span className="text-[20px] font-light leading-none">+</span>
              <span className="text-[10.5px] font-light tracking-[0.14em] [:lang(en)_&]:tracking-[0.02em]">{t(`${SLOT_PRICE.zh} · 永久`, `${SLOT_PRICE.en} · forever`)}</span>
            </button>
          </li>
        </ol>
        <ul className="mt-7 space-y-2 text-[12px] font-light leading-[1.8] tracking-[0.04em] text-ink-soft">
          <li>{t('前 2 个种植位永久免费。', 'Your first 2 places are free forever.')}</li>
          <li>{t(`从第 3 个起，每个 ${SLOT_PRICE.zh}，一次购买，永久拥有。`, `From the 3rd, each is ${SLOT_PRICE.en} — bought once, yours forever.`)}</li>
          <li>{t('窗台只是观看权限，不占用种植位；只有进入花园的植物才占用种植位。', 'The windowsill is viewing access only and uses no planting place; only plants in your garden use a place.')}</li>
          <li>{t('生命档案永久保留，不占用种植位。', 'Life archives are kept forever and use no place.')}</li>
        </ul>
      </Section>
      <div className="flex items-end justify-between px-8 pt-8">
        <InkButton onClick={() => a.sheet({ kind: 'buySelf' })}>{t('为自己添一个种植位', 'Add a planting place')}</InkButton>

      </div>
      <Section title={t('记录', 'History')} className="mt-10 pb-[max(40px,5cqh)]">
        {bought.length === 0 && giftedPlaces.length === 0 && <p className="py-2 text-[11.5px] font-light text-ink-faint">{t('还没有购买记录。', 'Nothing bought yet.')}</p>}
        {bought.map((p) => (
          <p key={p.id} className="pt-hair relative flex justify-between py-3 text-[12.5px] font-light tracking-[0.06em] text-ink-soft">
            <span>{t('为自己添了一个种植位', 'A place for me')}</span>
            <span className="text-ink-faint">{formatDate(p.at, lang)}</span>
          </p>
        ))}
        {giftedPlaces.map((p) => (
          <p key={p.id} className="pt-hair relative flex justify-between py-3 text-[12.5px] font-light tracking-[0.06em] text-ink-soft">
            <span>{t(p.status === 'refunded' ? '赠送种植位 · 已退回' : p.status === 'redeemed' ? '赠送种植位 · 已交付' : '赠送种植位 · 待接受', p.status === 'refunded' ? 'Gifted place · refunded' : p.status === 'redeemed' ? 'Gifted place · delivered' : 'Gifted place · pending')}</span>
            <span className="text-ink-faint">{formatDate(p.at, lang)}</span>
          </p>
        ))}
      </Section>
    </PaperGround>
  )
}
