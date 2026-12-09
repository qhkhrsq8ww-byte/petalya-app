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
  return (
    <PaperGround>
      <PageHead title={t('赠花与窗台', 'Gifts & windowsills')} sub={t('让关心，有一种安静的表达。', 'A quiet way to show you care.')} />
      <Section className="mt-4">
        <Note>{t('窗台是赠花后由收花人主动开启的一扇窗。分享时只展示植物图片、生长阶段、植物姿态和最近更新时间，不同步具体健康数据或健康记录。', 'A windowsill is opened by the recipient after accepting a gift. Sharing shows only the plant image, growth stage, posture and last updated time — never specific health data or health records.')}</Note>
      </Section>
      <Section title={t('待接受的赠花', 'Pending gifts')} className="mt-8">
        {s.plants.filter((p) => p.giftPending).map((p) => (
          <Row
            key={p.id}
            label={t(SPECIES[p.species].name)}
            hint={t('已发出 · 等待对方接受', 'Sent · awaiting acceptance')}
            onClick={() => a.push({ name: 'shares', plant: p.id })}
          />
        ))}
        {!s.plants.some((p) => p.giftPending) && <Note>{t('目前没有待接受的赠花邀请。赠出记录会保留在生命档案中。', 'No pending gift invitations. Your gift records are kept in the life archive.')}</Note>}
      </Section>
      <Section title={t('我在观看的', 'I watch')} className="mt-8">
        {s.window.map((w) => (
          <Row
            key={w.id}
            label={t(`来自${w.owner.name.zh}`, `From ${w.owner.name.en}`)}
            hint={t(`最近更新 · ${formatDate(w.updatedAt ?? w.placedAt, lang)}`, `Last updated · ${formatDate(w.updatedAt ?? w.placedAt, lang)}`)}
            right={
              <button type="button" onClick={() => a.sheet({ kind: 'removeView', id: w.id })} className="text-[11.5px] font-light tracking-[0.14em] text-ink-faint transition hover:text-ink [:lang(en)_&]:tracking-[0.02em]">
                {t('移除', 'Remove')}
              </button>
            }
          />
        ))}
        {!s.window.length && <Note>{t('窗台上还没有植物。打开别人发来的邀请链接，就能在这里观看。', 'Nothing on your window yet. Open an invitation link someone sends you to watch here.')}</Note>}
        <Row label={t('收到的邀请', 'Received invitations')} value={waiting ? String(waiting) : ''} onClick={() => a.push({ name: 'porch' })} />
      </Section>
      <div className="px-8 pb-[max(40px,5cqh)] pt-2">
        <Note>{t('窗台只展示植物图片、生长阶段、姿态和最近更新时间，不展示具体健康数据。收花人可以随时关闭分享，赠花人也可以随时移除窗台上的观看。', 'The windowsill shows only the plant image, growth stage, posture and last updated time — never specific health data. The recipient can stop sharing at any time, and the giver can remove the windowsill view at any time.')}</Note>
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
          {t('赠花邀请 · 花园有空位', 'Gift invitation · room available')}
        </button>
        <button type="button" className={btn} onClick={() => a.demoInvite('full')}>
          {t('赠花邀请 · 花园已满', 'Gift invitation · garden full')}
        </button>
        <button type="button" className={btn} onClick={() => a.demoInvite('gift')}>
          {t('收到赠花邀请', 'Gift invitation')}
        </button>
        <button type="button" className={btn} onClick={a.demoClaim}>
          {t('模拟对方接受赠花', 'Simulate gift acceptance')}
        </button>
        <button type="button" className={btn} onClick={a.demoRevoke}>
          {t('主人关上一扇窗', 'An owner closes a window')}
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
          {t('+7 天', '+7 days')}
        </button>
        <button type="button" className={btn} disabled={!cur} onClick={() => cur && a.completeNow(cur.id)}>
          {t('让当前向日葵完成', 'Complete current sunflower')}
        </button>
      </div>
    </div>
  )
}

export function Rules() {
  const { t } = useT()
  const rules = [
    { h: t('种植位', 'Planting places'), b: t(`花园里的每株植物占用一个种植位。窗台只是观看权限，不占用种植位。前 ${FREE_SLOTS} 个种植位永久免费；之后可按页面提示增加。赠花不会附赠种植位。`, `Each plant in your Garden uses one planting place. Windowsill viewing is only a permission and uses no place. Your first ${FREE_SLOTS} places are free; additional places can be added when needed. Gifts do not include extra places.`) },
    { h: t('赠送植物', 'Giving a plant'), b: t('从自己的花园选择一株真实存在的植物赠送。对方接受后，植物才转移所有权：从你的花园移出，进入对方的花园。接受前，它仍属于你，并继续占用你的种植位。', 'Choose an existing plant from your Garden. Ownership transfers only when the recipient accepts: it leaves your Garden and joins theirs. Until then, it remains yours and uses your planting place.') },
    { h: t('赠花邀请', 'Gift invitations'), b: t('邀请有效期为 7 天。对方可以接受、拒绝或暂不处理；暂不处理不等于拒绝。接受前你可以撤回，接受后不能收回。拒绝、撤回或过期后，植物留在你的花园并恢复生长。', 'Invitations last 7 days. The recipient may accept, decline or leave it unanswered; not responding is not a refusal. You can withdraw before acceptance, but not after. If declined, withdrawn or expired, the plant stays in your Garden and resumes growing.') },
    { h: t('状态交接', 'Passing on its state'), b: t('对方接受时，植物保留赠出时的生长阶段、姿态和视觉形态。之后才开始随着对方的身心节律继续生长，不会在交接瞬间跳变。', 'When accepted, the plant keeps the growth stage, posture and visual form it had when gifted. Only after the handover does it begin following the recipient’s rhythms, without a sudden visual jump.') },
    { h: t('窗台分享', 'Windowsill sharing'), b: t('接受赠花后，收花人可以单独决定是否让赠送者在窗台看见这株植物。接受赠花不等于同意分享；分享可以之后开启，也可以随时关闭。', 'After accepting a gift, the recipient separately decides whether the giver may see the plant on their windowsill. Accepting a gift does not mean agreeing to share; sharing can be enabled later or turned off at any time.') },
    { h: t('隐私', 'Privacy'), b: t('窗台只展示植物图片、生长阶段、植物姿态和最近更新时间，不展示步数、睡眠、心率等原始健康数据，也不展示健康报告或评分。', 'The windowsill shows only the plant image, lifecycle stage, posture and last updated time. It never shows raw health data such as steps, sleep or heart rate, nor health reports or scores.') },
    { h: t('生命档案', 'Life records'), b: t('赠送者只保留赠出那一刻的静态记录；收花人从接受时开始记录植物完整的一生。植物自然完成生命周期后，进入收花人的生命档案，赠送者窗台上的实时展示同时结束。', 'The giver keeps a still record of the moment it was gifted. The recipient records the plant’s full life from acceptance onward. When its lifecycle completes, it enters the recipient’s life archive and its live windowsill display ends.') },
    { h: t('二次转赠', 'Passing it on again'), b: t('V1 暂不支持二次转赠。一株植物同一时刻只属于一个人。', 'V1 does not support gifting a gifted plant onward. A plant belongs to one person at a time.') },
    { h: t('健康数据', 'Health data'), b: t('健康数据只在本人授权后用于映照自己的植物姿态。赠花和窗台分享都不会转移或公开原始健康数据。', 'With permission, health data is used only to shape your own plant’s posture. Gifting and windowsill sharing never transfer or reveal raw health data.') },
  ]
  return (
    <PaperGround>
      <PageHead title={t('生长约定', 'How Petalya grows')} sub={t('V1.0 · 赠花与窗台', 'V1.0 · Gifts & windowsills')} />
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
