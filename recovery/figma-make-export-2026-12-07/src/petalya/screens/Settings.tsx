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
        title={t('演示健康链接', 'Demo health link')}
        sub={h.connected && h.since ? t(`演示链接 · 自${formatDate(h.since, lang)}起`, `Demo link · since ${formatDate(h.since, lang)}`) : t('演示状态：尚未链接，植物继续自然生长。', 'Demo status: not linked — your plants continue to grow naturally.')}
      />
      <Section title={t('演示授权项目', 'Demo permission settings')} className="mt-8">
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
            {t('撤销演示链接', 'Revoke demo link')}
          </button>
        ) : (
          <InkButton onClick={() => a.sheet({ kind: 'permission' })}>{t('模拟建立链接', 'Simulate link')}</InkButton>
        )}
      </div>
    </PaperGround>
  )
}

export function Privacy() {
  const { s, a } = useStore()
  const { t } = useT()
  const items = [
    { k: 'stage' as const, label: t('生长阶段', 'Growth stage') },
    { k: 'posture' as const, label: t('植物姿态', 'Plant posture') },
    { k: 'days' as const, label: t('相伴天数', 'Days together') },
    { k: 'notes' as const, label: t('附言', 'Notes') },
  ]
  return (
    <PaperGround>
      <PageHead title={t('隐私', 'Privacy')} sub={t('观看者在窗台上能看到的内容。', 'What viewers can see on their window.')} />
      <Section title={t('分享的植物会显示', 'Shared plants show')} className="mt-8">
        <Row label={t('植物本身', 'The plant itself')} hint={t('分享即可见', 'Always, once shared')} />
        {items.map((x) => (
          <Row key={x.k} label={x.label} right={<Toggle label={x.label} on={s.privacy[x.k]} onChange={(v) => a.patch((p) => ({ privacy: { ...p.privacy, [x.k]: v } }))} />} />
        ))}
        <Note>{t('窗台支持独立的单向分享。主人的睡眠、活动与心率趋势只转化为植物姿态，不同步具体健康数据或健康记录。生长阶段、相伴天数和附言是否展示，由分享者自行选择。', 'Windowsill supports independent, one-way sharing. The owner’s sleep, activity and heart-rate trends are reflected only through plant posture; specific health data and health records are never shared. The sharer chooses whether to show the growth stage, days together and a personal note.')}</Note>
      </Section>
    </PaperGround>
  )
}

export function Notifications() {
  const { s, a } = useStore()
  const { t } = useT()
  const items = [
    { k: 'stage' as const, label: t('进入新的生命阶段', 'A new life stage'), hint: t('轻轻告诉你一次', 'Told once, gently') },
    { k: 'window' as const, label: t('有人认领了你的邀请', 'Someone accepts your invitation') },
    { k: 'porch' as const, label: t('门廊有新的心意', 'Something waits on the porch'), hint: t('到期前 12 小时再轻轻提醒一次', 'Once more, 12 hours before it drifts away') },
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
        <Row label={t('导出生命档案', 'Export life archives')} onClick={() => a.toast({ zh: '生命档案已准备好导出', en: 'Your archives are ready to export' })} />
        <Row label={t('恢复购买', 'Restore purchases')} onClick={() => a.toast({ zh: '种植位已恢复', en: 'Places restored' })} />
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
      <PageHead title={t('分享与窗台', 'Sharing & window')} sub={t('让关心，有一种安静的表达。', 'A quiet way to show you care.')} />
      <Section className="mt-4">
        <Note>{t('窗台支持独立的单向分享。主人的睡眠、活动与心率趋势只转化为植物姿态，不同步具体健康数据或健康记录。生长阶段、相伴天数和附言是否展示，由分享者自行选择。', 'Windowsill supports independent, one-way sharing. The owner’s sleep, activity and heart-rate trends are reflected only through plant posture; specific health data and health records are never shared. The sharer chooses whether to show the growth stage, days together and a personal note.')}</Note>
      </Section>
      <Section title={t('我打开的窗', 'Windows I opened')} className="mt-8">
        {s.plants.map((p) => (
          <Row
            key={p.id}
            label={t(SPECIES[p.species].name)}
            hint={p.shares.length ? t(`${p.shares.length} 扇窗 · ${p.shares.filter((x) => x.status === 'accepted').length} 扇已接收`, `${p.shares.length} open · ${p.shares.filter((x) => x.status === 'accepted').length} accepted`) : t('尚未分享', 'Not shared')}
            onClick={() => (p.shares.length ? a.push({ name: 'shares', plant: p.id }) : a.sheet({ kind: 'composer', id: p.id }))}
          />
        ))}
        {!s.plants.length && <Note>{t('花园里还没有正在生长的植物。', 'Nothing is growing in your garden yet.')}</Note>}
      </Section>
      <Section title={t('我在观看的', 'I watch')} className="mt-8">
        {s.window.map((w) => (
          <Row
            key={w.id}
            label={t(`来自${w.owner.name.zh}`, `From ${w.owner.name.en}`)}
            hint={w.revokedAt ? t('主人已停止分享 · 仍占用一个种植位', 'Sharing stopped · still uses a place') : t(`${formatDate(w.placedAt, lang)}迎入 · 占用一个种植位`, `Welcomed ${formatDate(w.placedAt, lang)} · uses a place`)}
            right={
              <button type="button" onClick={() => a.sheet({ kind: 'removeView', id: w.id })} className="text-[11.5px] font-light tracking-[0.14em] text-ink-faint transition hover:text-ink [:lang(en)_&]:tracking-[0.02em]">
                {t('移除', 'Remove')}
              </button>
            }
          />
        ))}
        {!s.window.length && <Note>{t('窗台上还没有植物。打开别人发来的邀请链接，就能在这里观看。', 'Nothing on your window yet. Open an invitation link someone sends you to watch here.')}</Note>}
        <Row label={t('待安放邀请', 'Waiting invitations')} value={waiting ? String(waiting) : ''} onClick={() => a.push({ name: 'porch' })} />
      </Section>
      <div className="px-8 pb-[max(40px,5cqh)] pt-2">
        <Note>{t('观看者可以通过植物的生长与姿态，感受分享者近期的身心状态，但看不到具体健康数据或隐私记录。分享的人可以随时关窗，观看的人可以随时移除。', 'Viewers can sense the sharer’s recent well-being through the plant’s growth and posture, but never see specific health data or private records. The sharer can close a window, and the viewer can remove it, at any time.')}</Note>
      </div>
    </PaperGround>
  )
}

export function Settings() {
  const { s, a } = useStore()
  const { t } = useT()
  const now = nowOf(s)
  const waiting = s.porch.filter((i) => now < i.arrivedAt + PORCH).length
  const offset = s.offset
  return (
    <PaperGround>
      <PageHead title={t('设置', 'Settings')} />
      <Section title={t('花园', 'Garden')} className="mt-8">
        <Row label={t('我的植物', 'My plants')} value={String(s.plants.length)} onClick={() => a.push({ name: 'plants' })} />
        <Row label={t('种植位', 'Planting places')} hint={t(`前 ${FREE_SLOTS} 个永久免费`, `First ${FREE_SLOTS} free forever`)} value={`${usedOf(s)} / ${capacityOf(s)}`} onClick={() => a.push({ name: 'slots' })} />
        <Row label={t('生命档案', 'Life archive')} hint={t('永久保留，不占种植位', 'Kept forever, uses no place')} value={String(s.archives.length)} onClick={() => a.push({ name: 'archives' })} />
      </Section>
      <Section title={t('窗台与分享', 'Window & sharing')} className="mt-9">
        <Row label={t('分享与窗台', 'Sharing & window')} hint={t('我打开的窗 · 我在观看的', 'Windows I opened · plants I watch')} onClick={() => a.push({ name: 'sharing' })} />
        <Row label={t('待安放邀请', 'Waiting invitations')} value={waiting ? String(waiting) : ''} onClick={() => a.push({ name: 'porch' })} />
        <Row label={t('观看者能看到什么', 'What viewers can see')} onClick={() => a.push({ name: 'privacy' })} />
      </Section>
      <Section title={t('健康', 'Health')} className="mt-9">
        <Row label={t('健康链接', 'Health link')} value={s.health.connected ? t('已链接', 'Linked') : t('未链接', 'Not linked')} onClick={() => a.push({ name: 'health' })} />
      </Section>
      <Section title={t('通用', 'General')} className="mt-9">
        <Row label={t('提醒', 'Notifications')} onClick={() => a.push({ name: 'notifications' })} />
        <Row label={t('语言', 'Language')} right={<LangSwitch />} />
        <Row label={t('账户', 'Account')} onClick={() => a.push({ name: 'account' })} />
        <Row label={t('生长约定', 'How Petalya grows')} hint={t('犹豫期、种植位、门廊与谢幕', 'Hesitation, places, porch and curtain call')} onClick={() => a.push({ name: 'rules' })} />
      </Section>
      <Section title={t('演示', 'Demo')} className="mt-10">
        <Row label="Sunflower Asset Review" hint={t('内部验收 · 正式素材与 App 实际效果', 'Internal review · formal assets and live App rendering')} onClick={() => a.push({ name: 'lab' })} />
        <Row label={t('初次来访', 'A first visit')} tone="quiet" onClick={() => a.reset('new')} />
        <Row label={t('刚刚播种（犹豫期）', 'Just sown (hesitation)')} tone="quiet" onClick={() => a.reset('sown')} />
        <Row label={t('示例花园', 'The sample garden')} tone="quiet" onClick={() => a.reset('returning')} />
        <DemoClock />
        <DemoReceive />
        <Row label={t('窗台显示为空', 'Show an empty window')} tone="quiet" right={<Toggle label="empty" on={s.windowHidden} onChange={(v) => a.patch({ windowHidden: v })} />} />
        {offset > 0 && <Note>{t(`模拟时间已前进 ${Math.floor(offset / DAY)} 日 ${Math.floor((offset % DAY) / HOUR)} 小时`, `Simulated time +${Math.floor(offset / DAY)}d ${Math.floor((offset % DAY) / HOUR)}h`)}</Note>}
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
          {t('收到邀请 · 有空位', 'Invitation · room')}
        </button>
        <button type="button" className={btn} onClick={() => a.demoInvite('full')}>
          {t('收到邀请 · 已满', 'Invitation · full')}
        </button>
        <button type="button" className={btn} onClick={() => a.demoInvite('gift')}>
          {t('收到邀请 · 附赠种植位', 'Invitation · place included')}
        </button>
        <button type="button" className={btn} onClick={a.demoClaim}>
          {t('对方认领我的邀请', 'They accept mine')}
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
    { h: t('萌芽犹豫期', 'Hesitation'), b: t('播种后的前 24 小时，可以收回种子重新选择。超过 24 小时，它将正式扎根，锁定直至自然完成。', 'For 24 hours after sowing you may take the seed back and choose again. After that it takes root and stays until its life completes.') },
    { h: t('种植位', 'Places'), b: t(`花园与窗台共用种植位。前 ${FREE_SLOTS} 个永久免费，从第 3 个起每个 ${SLOT_PRICE.zh}，一次购买永久拥有；也可以在分享时附赠给对方。`, `Garden and Window share places. The first ${FREE_SLOTS} are free forever; from the 3rd, each is ${SLOT_PRICE.en}, bought once and kept forever. You can also include one when sharing.`) },
    { h: t('保护', 'Protection'), b: t('正在生长的自家植物受保护，不会被窗台上的植物挤占。', 'Your growing plants are protected and never displaced by a watched plant.') },
    { h: t('礼貌门廊', 'Porch'), b: t('没有空位时，邀请以静态预览停留 72 小时，不常驻、不占位；可迎入窗台、忽略，或让它散去。', 'With no free place, an invitation waits as a still preview for 72 hours — never staying, using no place. Welcome it, set it aside, or let it drift away.') },
    { h: t('谢幕', 'Curtain call'), b: t('窗台上的植物自然完成后，定格停留 48 小时，然后自动离开，空出种植位；也可以提前释放。', 'When a watched plant completes, it stays still for 48 hours, then leaves by itself and frees the place — or free it sooner.') },
    { h: t('生命档案', 'Life archive'), b: t('每一株植物的档案永久保留，不占用种植位。', 'Every plant’s archive is kept forever and uses no place.') },
    { h: t('一株一窗', 'One plant, one window'), b: t('没有好友关系。每次分享都为当前这株植物生成一个独立的一次性邀请；植物仍属于主人，观看者只读。', 'No friends system. Each share creates one independent, one-off invitation for that plant; the plant stays its owner’s and the viewer only watches.') },
    { h: t('关窗', 'Closing the window'), b: t('双向平等：分享的人可以随时关闭某扇窗，观看的人可以随时移除。', 'Equal both ways: the sharer may close any window, and the viewer may remove it, at any time.') },
    { h: t('健康数据', 'Health data'), b: t('由你主动授权，可跳过、管理或撤销；只映照为姿态，不让植物跳过、倒退或重置阶段，也不呈现分数或诊断。', 'Only with your permission; skip, manage or revoke it any time. It is only reflected as posture — never skipping, reversing or restarting a stage, never a score or diagnosis.') },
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
