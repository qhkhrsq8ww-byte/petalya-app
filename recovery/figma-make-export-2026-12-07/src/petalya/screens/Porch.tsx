import { formatDate, useT } from '../i18n'
import { FREE_SLOTS, leftText, PORCH, SLOT_PRICE, stageOf } from '../lifecycle'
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
  // a still preview of the plant as it was when sent — no breath, no sway
  const stage = stageOf(inv, inv.arrivedAt)

  if (expired) {
    return (
      <article className="relative overflow-hidden rounded-[3px] border border-dashed border-ink/15 px-5 py-5" style={{ animation: 'pt-fade-in 1.4s ease both' }}>
        <div className="flex gap-4 opacity-40 blur-[0.4px]">
          <StageThumb species={sp} stage={stage} className="aspect-square w-[64px] shrink-0 rounded-[2px] bg-paper-deep/40 grayscale-[.6]" />
          <div className="min-w-0">
            <p className="text-[14px] font-light tracking-[0.14em] text-ink [:lang(en)_&]:tracking-[0.02em]">{t(`${name}的${sp.name.zh}`, `${name}’s ${sp.name.en.toLowerCase()}`)}</p>
            <p className="mt-1 text-[11px] font-light text-ink-faint">{t('72 小时已过', '72 hours have passed')}</p>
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
          <p className="text-[11px] font-light tracking-[0.2em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{t('赠花邀请', 'A gift for you')}</p>
          <p className="mt-1.5 text-[15px] font-light leading-snug tracking-[0.12em] text-ink [:lang(en)_&]:tracking-[0.01em]">
            {t(`${name}送给你一株${sp.name.zh}`, `${name} gifted you a ${sp.name.en.toLowerCase()}`)}
          </p>
          <p className="mt-1.5 text-[11px] font-light tracking-[0.08em] text-ink-soft">
            <span className="text-umber">{t(sp.stages[stage].name)}</span> · {t(`送达于${formatDate(inv.arrivedAt, 'zh')}`, `Arrived ${formatDate(inv.arrivedAt, 'en')}`)}
          </p>
          <p className="mt-3 text-[12px] font-light leading-[1.9] tracking-[0.04em] text-ink-soft">{t(`这株花由 ${name} 亲手养护。接受后，它将成为你的植物，进入你的花园。它现在正处于${t(sp.stages[stage].name)}状态，之后随着你的身心节律继续生长。`, `This flower was cared for by ${name}. Once accepted, it will become yours and join your garden. It is currently in the ${sp.stages[stage].name.en} stage; from then on, it will continue growing with your own rhythms.`)}</p>
        </div>
      </div>
      {inv.gift && <p className="mt-3 text-[11px] font-light tracking-[0.12em] text-umber [:lang(en)_&]:tracking-[0.02em]">{t('主人已为你附赠一个永久种植位', 'Its owner included a permanent place for you')}</p>}
      {inv.note && <p className="mt-4 text-[13px] font-light leading-[1.8] tracking-[0.06em] text-ink">“{t(inv.note)}”</p>}
      <div className="mt-4 flex items-center gap-3">
        <span className="relative h-px flex-1 bg-ink/10">
          <span className="absolute inset-y-0 left-0 bg-umber/50" style={{ width: `${(left / PORCH) * 100}%` }} />
        </span>
        <span className="shrink-0 text-[10.5px] font-light tracking-[0.12em] text-ink-faint">{t(`还剩 ${leftText(left).zh}`, `${leftText(left).en} left`)}</span>
      </div>
      <div className="mt-3 flex items-end justify-between">
        <InkButton className="!text-[13.5px]" onClick={() => a.welcome(inv.id)}>
          {t('接受赠花', 'Accept gift')}
        </InkButton>
        <button type="button" onClick={() => a.dismissInvite(inv.id)} className="pb-3 text-[12px] font-light tracking-[0.22em] text-ink-faint transition hover:text-ink-soft [:lang(en)_&]:tracking-[0.04em]">
          {t('暂不接受', 'Not now')}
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
      <PageHead title={t('收到的赠花', 'Gift invitations')} sub={t('你收到的赠花邀请会在这里等待回应。', 'Gift invitations you receive will wait here for your response.')} />
      <Section className="mt-6">
        <p className="text-[12.5px] font-light leading-[1.9] tracking-[0.04em] text-ink-soft">
          {t('接受后，这株花将成为你的植物，进入你的花园。它会保留赠出时的生长阶段，之后随着你的身心节律继续生长。接受赠花需要一个空闲种植位。', 'Once accepted, this plant becomes yours and joins your garden. It keeps the growth stage it was in when gifted, then continues growing with your own rhythms. You need a free planting place to accept it.')}
        </p>
        <p className="mt-3 text-[11.5px] font-light tracking-[0.1em] text-ink-faint [:lang(en)_&]:tracking-[0.02em]">
          {room ? t(`现在有空位 · ${usedOf(s)} / ${capacityOf(s)}`, `A place is free · ${usedOf(s)} / ${capacityOf(s)}`) : t(`种植位已满 · ${usedOf(s)} / ${capacityOf(s)}`, `All places taken · ${usedOf(s)} / ${capacityOf(s)}`)}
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
    ...s.window.map((w) => ({ key: w.id, label: t(`窗台 · ${w.owner.name.zh}`, `Window · ${w.owner.name.en}`), kind: 'window' as const })),
  ]
  const bought0 = s.purchases.filter((p) => p.for === 'me').length
  const slots = Array.from({ length: Math.max(cap, occupants.length) }, (_, i) => ({ i, who: occupants[i], free: i < FREE_SLOTS, gifted: i >= FREE_SLOTS + bought0 }))
  const bought = s.purchases.filter((p) => p.for === 'me')
  const gifts = s.purchases.filter((p) => p.for !== 'me')
  return (
    <PaperGround>
      <PageHead title={t('种植位', 'Planting places')} sub={t(`${usedOf(s)} / ${cap} 已有植物 · 花园与窗台共用`, `${usedOf(s)} / ${cap} in use · shared by Garden and Window`)} />
      <Section className="mt-8">
        <ol className="grid grid-cols-3 gap-3">
          {slots.map(({ i, who, free, gifted }) => (
            <li key={i} className={`relative flex aspect-[3/4] flex-col justify-between rounded-[3px] p-3 ${who ? 'bg-ivory/80 shadow-[0_10px_24px_-18px_rgba(74,52,36,.5)]' : 'border border-dashed border-ink/20'}`}>
              <span className="text-[10px] font-light tracking-[0.2em] text-ink-faint">{lang === 'zh' ? `第${'一二三四五六七八九十'[i] ?? i + 1}位` : `No. ${i + 1}`}</span>
              {who ? (
                <span className={`text-[11.5px] font-light leading-snug tracking-[0.06em] ${who.kind === 'mine' ? 'text-umber' : 'text-ink-soft'}`}>{who.label}</span>
              ) : (
                <span className="text-[11.5px] font-light tracking-[0.1em] text-ink-faint">{t('空着', 'Free')}</span>
              )}
              <span className="text-[9.5px] font-light tracking-[0.16em] text-ink-faint [:lang(en)_&]:tracking-[0.04em]">{free ? t('永久免费', 'Free forever') : gifted ? t('受赠 · 永久', 'Gifted · forever') : t('已购 · 永久', 'Owned forever')}</span>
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
          <li>{t('花园与窗台共用种植位；正在生长的自家植物受保护，不会被窗台上的植物挤占。', 'Garden and Window share places; your growing plants are protected and never displaced by a watched plant.')}</li>
          <li>{t('生命档案永久保留，不占用种植位。', 'Life archives are kept forever and use no place.')}</li>
          <li>{t('分享时可以附赠一个种植位，对方接收时永久获得。', 'When sharing, you can include a place; it becomes theirs forever when they accept.')}</li>
        </ul>
      </Section>
      <div className="flex items-end justify-between px-8 pt-8">
        <InkButton onClick={() => a.sheet({ kind: 'buySelf' })}>{t('为自己添一个', 'Add one for me')}</InkButton>

      </div>
      <Section title={t('记录', 'History')} className="mt-10 pb-[max(40px,5cqh)]">
        {s.received > 0 && <p className="pt-hair relative py-3 text-[12.5px] font-light tracking-[0.06em] text-ink-soft">{t(`随邀请收到 ${s.received} 个永久种植位`, `${s.received} permanent place${s.received > 1 ? 's' : ''} received with invitations`)}</p>}
        {bought.length + gifts.length === 0 && s.received === 0 && <p className="py-2 text-[11.5px] font-light text-ink-faint">{t('还没有购买记录。', 'Nothing bought yet.')}</p>}
        {[...bought, ...gifts].map((p) => (
          <p key={p.id} className="pt-hair relative flex justify-between py-3 text-[12.5px] font-light tracking-[0.06em] text-ink-soft">
            <span>{p.for === 'me' ? t('为自己添了一个种植位', 'A place for me') : t('随邀请附赠了一个种植位', 'A place sent with an invitation')}</span>
            <span className="text-ink-faint">{formatDate(p.at, lang)}</span>
          </p>
        ))}
      </Section>
    </PaperGround>
  )
}
