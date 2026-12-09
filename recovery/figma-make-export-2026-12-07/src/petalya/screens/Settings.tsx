import { formatDate, useT } from '../i18n'
import { DAY, FREE_SLOTS, HOUR, PORCH, SLOT_PRICE } from '../lifecycle'
import { InkButton } from '../Scene'
import { SPECIES } from '../species'
import { capacityOf, nowOf, useNow, usedOf, useStore } from '../store'
import { PageHead, PaperGround, Row, Section, Toggle } from '../ui'
import { HEALTH_TYPES, HealthPromises, LangSwitch } from './common'

function Note({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 text-[11.5px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint">{children}</p>
}

export function Health() {
  const { s, a } = useStore()
  const { t, lang } = useT()
  const h = s.health
  return (
    <PaperGround>
      <PageHead
        title={t('健康数据连接（演示）', 'Health data connection (demo)')}
        sub={h.connected && h.since ? t(`演示链接 · 自${formatDate(h.since, lang)}起`, `Demo link · since ${formatDate(h.since, lang)}`) : t('演示状态：尚未链接，植物继续自然生长。', 'Demo status: not linked — your plants continue to grow naturally.')}
      />
      <Section title={t('可选择的数据项目（演示）', 'Data access choices (demo)')} className="mt-8">
        {HEALTH_TYPES.map((x) => (
          <Row key={x.id} label={t(x.name)} hint={t(x.hint)} right={<Toggle label={t(x.name)} on={h.types[x.id]} onChange={(v) => a.setHealthType(x.id, v)} />} />
        ))}
        <Note>{t('这些开关只改变本地演示状态，不会实际读取或上传健康数据。', 'These toggles only change the local demo state. No health data is actually read or uploaded.')}</Note>
      </Section>
      <Section title={t('我们承诺', 'Our promise')} className="mt-8">
        <HealthPromises />
      </Section>
      <div className="mt-auto px-8 pb-[max(40px,5cqh)] pt-10">
        {h.connected ? (
          <button type="button" onClick={() => a.sheet({ kind: 'revoke' })} className="py-2 text-[13px] font-light tracking-[0.24em] text-umber transition duration-700 hover:text-ink [:lang(en)_&]:tracking-[0.04em]">
            {t('重置演示连接状态', 'Reset demo connection')}
          </button>
        ) : (
          <InkButton onClick={() => a.sheet({ kind: 'permission' })}>{t('模拟连接状态', 'Simulate connection')}</InkButton>
        )}
      </div>
    </PaperGround>
  )
}

export function Privacy() {
  const { t } = useT()
  const fields = [
    t('植物图片', 'Plant image'),
    t('生长阶段', 'Growth stage'),
    t('植物姿态', 'Plant posture'),
    t('最近更新时间', 'Last updated'),
  ]
  return (
    <PaperGround>
      <PageHead title={t('隐私', 'Privacy')} sub={t('赠花分享后，对方在窗台上能看到的内容。', 'What the giver can see on their windowsill after you choose to share.')} />
      <Section title={t('分享时展示', 'Visible when shared')} className="mt-8">
        {fields.map((field) => <Row key={field} label={field} hint={t('展示', 'Shown')} />)}
        <Note>{t('只分享植物本身及其生长状态，不会公开步数、睡眠、心率等具体健康数据、健康报告或评分。', 'Only the plant and its growth state are shared. Specific health data such as steps, sleep and heart rate, along with health reports or scores, are never shared.')}</Note>
      </Section>
    </PaperGround>
  )
}

export function Notifications() {
  const { s, a } = useStore()
  const { t } = useT()
  const items = [
    { k: 'stage' as const, label: t('进入新的生命阶段', 'A new life stage'), hint: t('轻轻告诉你一次', 'Told once, gently') },
    { k: 'window' as const, label: t('有人接收了你的植物邀请', 'Someone accepts your plant invitation') },
    { k: 'porch' as const, label: t('收到新的赠花邀请', 'A new plant invitation arrives'), hint: t('到期前 12 小时再轻轻提醒一次', 'Once more, 12 hours before it drifts away') },
    { k: 'quiet' as const, label: t('夜间静默', 'Quiet at night'), hint: t('22:00 – 8:00 不打扰', 'No alerts 22:00 – 8:00') },
  ]
  return (
    <PaperGround>
      <PageHead title={t('提醒', 'Notifications')} sub={t('少而轻，从不催促。', 'Few and light, never urgent.')} />
      <Section className="mt-8">
        {items.map((x) => (
          <Row key={x.k} label={x.label} hint={x.hint} right={<Toggle label={x.label} on={s.notify[x.k]} onChange={(v) => a.patch((p) => ({ notify: { ...p.notify, [x.k]: v } }))} />} />
        ))}
      </Section>
    </PaperGround>
  )
}

export function Account() {
  const { s, a } = useStore()
  const { t } = useT()
  return (
    <PaperGround>
      <PageHead title={t('账户', 'Account')} />
      <Section className="mt-8">
        <Row label={t('邀请署名', 'Invitation signature')} hint={t('对方在邀请中看到的称呼，可在每次分享时修改', 'The name viewers see; editable each time you share')} value={s.signature || t('未设置', 'Not set')} />
        <Row label={t('导出生命档案（演示）', 'Export life archives (demo)')} onClick={() => a.toast({ zh: '当前演示版本尚未提供档案导出', en: 'Archive export is not available in this demo' })} />
        <Row label={t('恢复购买（演示）', 'Restore purchases (demo)')} onClick={() => a.toast({ zh: '当前演示版本不支持真实购买或恢复购买', en: 'Purchases and restore are not available in this demo' })} />
        <Row label={t('退出登录', 'Sign out')} tone="quiet" onClick={() => a.toast({ zh: '演示中不会真的退出', en: 'Sign-out is disabled in this demo' })} />
      </Section>
    </PaperGround>
  )
}


export function Sharing() {
  const { s, a } = useStore()
  const { t, lang } = useT()
  const now = useNow()
  const waiting = s.porch.filter((i) => now < i.arrivedAt + PORCH).length
  const gifting = s.plants.filter((p) => !!p.giftPending)
  return (
    <PaperGround>
      <PageHead title={t('赠花与窗台', 'Gifts & windowsill')} sub={t('赠花是心意，分享是自愿，窗台是连接。', 'A gift is a gesture, sharing is a choice, and the windowsill is a connection.')} />
      <Section className="mt-4">
        <Note>{t('赠花接受后，收花人可以单独决定是否让赠花的人在窗台观看。窗台只展示植物图片、生长阶段、植物姿态和最近更新时间，不同步具体健康数据。', 'After accepting a gift, the recipient independently decides whether the giver may view it. The windowsill shows only the plant image, growth stage, posture and last updated time — never specific health data.')}</Note>
      </Section>
      <Section title={t('我赠出的植物', 'Plants I have gifted')} className="mt-8">
        {gifting.map((p) => (
          <Row key={p.id} label={t(SPECIES[p.species].name)} hint={t('赠花邀请待接受 · 可随时撤回', 'Gift invitation pending · can be withdrawn')} onClick={() => a.push({ name: 'shares', plant: p.id })} />
        ))}
        {!gifting.length && <Note>{t('目前没有待接受的赠花邀请。', 'No pending gift invitations.')}</Note>}
      </Section>
      <Section title={t('我在观看的植物', 'Plants on my windowsill')} className="mt-8">
        {s.window.map((w) => (
          <Row key={w.id} label={t(SPECIES[w.species].name)} hint={t(`最近更新 · ${formatDate(w.updatedAt ?? w.placedAt, lang)}`, `Last updated · ${formatDate(w.updatedAt ?? w.placedAt, lang)}`)} right={<button type="button" onClick={() => a.sheet({ kind: 'removeView', id: w.id })} className="text-[11.5px] font-light tracking-[0.14em] text-ink-faint transition hover:text-ink">{t('移除', 'Remove')}</button>} />
        ))}
        {!s.window.length && <Note>{t('窗台上还没有植物。', 'Nothing on your windowsill yet.')}</Note>}
        <Row label={t('收到的赠花', 'Gift invitations received')} value={waiting ? String(waiting) : ''} onClick={() => a.push({ name: 'porch' })} />
      </Section>
      <div className="px-8 pb-[max(40px,5cqh)] pt-2">
        <Note>{t('收花人可以随时关闭分享，赠花人也可以随时移除窗台上的观看。赠花接受与分享授权是两件独立的事。', 'The recipient can stop sharing at any time, and the giver can remove the windowsill view. Accepting a gift and granting sharing permission are separate choices.')}</Note>
      </div>
    </PaperGround>
  )
}

export function Settings() {
  const { s, a } = useStore()
  const { t } = useT()
  const now = nowOf(s)
  const waiting = s.porch.filter((i) => now < i.arrivedAt + PORCH).length
    return (
    <PaperGround>
      <PageHead title={t('设置', 'Settings')} />
      <Section title={t('花园', 'Garden')} className="mt-8">
        <Row label={t('我的植物', 'My plants')} value={String(s.plants.length)} onClick={() => a.push({ name: 'plants' })} />
        <Row label={t('种植位', 'Planting places')} hint={t(`前 ${FREE_SLOTS} 个永久免费`, `First ${FREE_SLOTS} free forever`)} value={`${usedOf(s)} / ${capacityOf(s)}`} onClick={() => a.push({ name: 'slots' })} />
        <Row label={t('生命档案', 'Life archive')} hint={t('永久保留，不占种植位', 'Kept forever, uses no place')} value={String(s.archives.length)} onClick={() => a.push({ name: 'archives' })} />
      </Section>
      <Section title={t('窗台与分享', 'Window & sharing')} className="mt-9">
        <Row label={t('分享管理', 'Sharing settings')} hint={t('我分享的植物 · 我观看的植物', 'Plants I share · plants I watch')} onClick={() => a.push({ name: 'sharing' })} />
        <Row label={t('收到的邀请', 'Received invitations')} value={waiting ? String(waiting) : ''} onClick={() => a.push({ name: 'porch' })} />
        <Row label={t('观看者能看到什么', 'What viewers can see')} onClick={() => a.push({ name: 'privacy' })} />
      </Section>
      <Section title={t('健康', 'Health')} className="mt-9">
        <Row label={t('健康数据连接（演示）', 'Health data connection (demo)')} value={s.health.connected ? t('演示已连接', 'Demo connected') : t('未连接', 'Not connected')} onClick={() => a.push({ name: 'health' })} />
      </Section>
      <Section title={t('通用', 'General')} className="mt-9">
        <Row label={t('提醒', 'Notifications')} onClick={() => a.push({ name: 'notifications' })} />
        <Row label={t('语言', 'Language')} right={<LangSwitch />} />
        <Row label={t('账户', 'Account')} onClick={() => a.push({ name: 'account' })} />
        <Row label={t('生长约定', 'How Petalya grows')} hint={t('播种后可修改的时间、种植位和植物完成后的处理规则', 'Timing after sowing, planting places and what happens when a plant completes')} onClick={() => a.push({ name: 'rules' })} />
      </Section>

      <p className="mt-auto px-8 pb-[max(36px,4.4cqh)] pt-10 font-latin text-[13px] italic text-ink-faint">Petalya V1.1</p>
    </PaperGround>
  )
}

/** The other side of a window, for review. */
export function DemoReceive({ compact = false }: { compact?: boolean }) {
  const { a } = useStore()
  const { t } = useT()
  const btn = 'rounded-full border border-ink/15 px-3 py-1.5 text-[11px] font-light tracking-[0.08em] text-ink-soft transition hover:border-umber/40 hover:text-ink'
  return (
    <div className={compact ? '' : 'pt-hair relative py-4'}>
      {!compact && <p className="mb-3 text-[13px] font-light tracking-[0.06em] text-ink-soft">{t('模拟另一端', 'The other side')}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => a.demoInvite('room')}>
          {t('收到赠花 · 有空位', 'Gift · room available')}
        </button>
        <button type="button" className={btn} onClick={() => a.demoInvite('full')}>
          {t('收到赠花 · 花园已满', 'Gift · garden full')}
        </button>
        <button type="button" className={btn} onClick={() => a.demoInvite('gift')}>
          {t('收到赠花 · 盛放状态', 'Gift · in bloom')}
        </button>
        <button type="button" className={btn} onClick={a.demoClaim}>
          {t('模拟对方接受赠花', 'Simulate gift acceptance')}
        </button>
        <button type="button" className={btn} onClick={a.demoRevoke}>
          {t('收花人关闭分享', 'Recipient stops sharing')}
        </button>
      </div>
    </div>
  )
}

/** Time travel for review: every timed state follows from these. */
export function DemoClock({ compact = false }: { compact?: boolean }) {
  const { s, a } = useStore()
  const { t } = useT()
  const cur = s.plants[Math.min(s.gardenIndex, s.plants.length - 1)]
  const btn = 'rounded-full border border-ink/15 px-3 py-1.5 text-[11px] font-light tracking-[0.08em] text-ink-soft transition hover:border-umber/40 hover:text-ink disabled:opacity-30'
  return (
    <div className={compact ? '' : 'pt-hair relative py-4'}>
      {!compact && <p className="mb-3 text-[13px] font-light tracking-[0.06em] text-ink-soft">{t('模拟时间', 'Simulated time')}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => a.advance(HOUR)}>
          {t('+1 小时', '+1 hour')}
        </button>
        <button type="button" className={btn} onClick={() => a.advance(DAY)}>
          {t('+1 日', '+1 day')}
        </button>
        <button type="button" className={btn} onClick={() => a.advance(PORCH)}>
          {t('+72 小时', '+72 hours')}
        </button>
        <button type="button" className={btn} disabled={!cur} onClick={() => cur && a.completeNow(cur.id)}>
          {t('让当前向日葵完成', 'Complete current sunflower')}
        </button>
        <button type="button" className={btn} onClick={a.endCurtains}>
          {t('+48 小时（谢幕结束）', '+48h (curtain ends)')}
        </button>
      </div>
    </div>
  )
}

export function Rules() {
  const { t } = useT()
  const rules = [
    { h: t('赠花', 'Gifting'), b: t('从自己的花园选择一株亲手养护的植物赠送。对方接受后，植物所有权转移，进入对方的花园；同一株植物同一时刻只属于一个人。', 'Choose a plant you have cared for in your garden. Once accepted, ownership transfers and the plant joins the recipient’s garden. A plant belongs to one person at a time.') },
    { h: t('邀请有效期', 'Invitation period'), b: t('赠花邀请有效期为 7 天。接受前，赠送者可以撤回；撤回或过期后，植物解除锁定并继续在原花园生长。', 'Gift invitations are valid for 7 days. The giver may withdraw before acceptance; after withdrawal or expiry, the plant unlocks and continues growing in its original garden.') },
    { h: t('接受赠花', 'Accepting a gift'), b: t('接受后，植物保留赠出时的生长阶段和姿态，之后随着收花人的身心节律继续生长。收花人必须有空闲种植位；花园已满时，先整理花园腾出位置。', 'The plant keeps its stage and posture from the moment it was gifted, then continues with the recipient’s rhythms. The recipient needs a free planting place; if the garden is full, make room first.') },
    { h: t('种植位', 'Planting places'), b: t(`种植位只计算花园中的植物。前 ${FREE_SLOTS} 个永久免费，从第 3 个起每个 ${SLOT_PRICE.zh}，一次购买永久拥有。窗台只是观看权限，不占用种植位。`, `Only plants in the Garden use planting places. The first ${FREE_SLOTS} are free forever; from the 3rd, each is ${SLOT_PRICE.en}, bought once and kept forever. Windowsill viewing uses no place.`) },
    { h: t('分享授权', 'Sharing permission'), b: t('接受赠花后，收花人再单独决定是否让赠送者在窗台观看。接受赠花不等于同意分享；可以暂不分享、之后开启，也可以随时关闭。', 'After accepting, the recipient separately decides whether the giver may view the plant. Accepting a gift is not consent to share; sharing can be enabled later or turned off at any time.') },
    { h: t('窗台', 'Windowsill'), b: t('窗台只展示植物图片、生长阶段、植物姿态和最近更新时间。步数、睡眠、心率等原始健康数据、健康报告和评分都不会公开。', 'The windowsill shows only the plant image, growth stage, posture and last updated time. Raw steps, sleep, heart rate, health reports and scores are never shared.') },
    { h: t('关闭分享', 'Stopping sharing'), b: t('收花人关闭分享后，赠送者立即失去观看权限；赠送者也可以随时从自己的窗台移除这株植物。', 'When the recipient stops sharing, the giver immediately loses access. The giver may also remove the plant from their own windowsill at any time.') },
    { h: t('生命档案', 'Life archive'), b: t('赠送者只保留赠出瞬间的静态记录；收花人从接受时的状态开始，记录植物完整的一生。植物完成生命周期后进入主人的生命档案，窗台实时展示同时结束。', 'The giver keeps only a static record of the moment it was gifted. The recipient records the plant’s full life from the accepted state. When its life completes, it enters the owner’s archive and the windowsill display ends.') },
    { h: t('二次转赠', 'Re-gifting'), b: t('V1 暂不支持二次转赠。收花人拥有植物的养护、整理和归档权，但不能再次转赠。', 'Re-gifting is not supported in V1. The recipient can care for, organize and archive the plant, but cannot gift it onward.') },
    { h: t('健康数据', 'Health data'), b: t('健康数据由本人主动授权，只在本地用于植物状态表达；不向赠送者公开原始数据，也不呈现分数或诊断。', 'Health data is authorized by its owner and processed locally to shape the plant. Raw data is never shown to the giver, and no scores or diagnoses are presented.') },
  ]
  return (
    <PaperGround>
      <PageHead title={t('生长约定', 'How Petalya grows')} sub={t('V1.1 · 当前开放向日葵', 'V1.1 · sunflower only for now')} />
      <ol className="mt-8 space-y-7 px-8 pb-[max(40px,5cqh)]">
        {rules.map((r, i) => (
          <li key={i} className="flex gap-5">
            <span className="pt-[3px] font-latin text-[14px] italic text-ink-faint">{i + 1}</span>
            <div>
              <p className="text-[14.5px] font-light tracking-[0.2em] text-ink [:lang(en)_&]:tracking-[0.02em]">{r.h}</p>
              <p className="mt-1.5 text-[12.5px] font-light leading-[1.9] tracking-[0.04em] text-ink-soft">{r.b}</p>
            </div>
          </li>
        ))}
      </ol>
    </PaperGround>
  )
}
