import { useEffect, useState } from 'react'
import { dayText, formatDate, useT, zhNumber, type Text } from '../i18n'
import { completedAt, CYCLE_DAYS, daysLeftText, leftText, stageStart, type Sown } from '../lifecycle'
import { POSTURES, type PostureId } from '../postures'
import { ArtDetail, InkButton } from '../Scene'
import { artFor, SPECIES, type Species } from '../species'
import { capacityOf, postureOf, useStore, usedOf, type ArchiveEntry } from '../store'
import { LifeTrack, PageHead, PaperGround, PostureLine, Row, Section, Toggle } from '../ui'
import { Hero, LifeThread, modeName, StagePicture, StageThumb, useLife } from './common'

function TitleBlock({ species, meta }: { species: Species; meta: string[] }) {
  const { t, zh } = useT()
  return (
    <div className="relative z-10 -mt-6 px-8">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className={`text-ink ${zh ? 'text-[26px] font-light tracking-[0.3em]' : 'font-latin text-[32px] italic'}`}>{t(species.name)}</span>
        <span className="font-latin text-[14px] italic text-ink-faint">{species.latin}</span>
      </p>
      <p className="mt-2 text-[12px] font-light tracking-[0.12em] text-ink-soft [:lang(en)_&]:tracking-[0.02em]">{meta.filter(Boolean).join(' · ')}</p>
    </div>
  )
}

function Note({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-[11.5px] font-light leading-[1.8] tracking-[0.04em] text-ink-faint ${className}`}>{children}</p>
}


/* ——— my plant ——— */

export function PlantDetail({ id }: { id: string }) {
  const { s, a } = useStore()
  const { t, lang } = useT()
  const plant = s.plants.find((p) => p.id === id)
  const life = useLife(plant ?? { sownAt: 0, mode: 'virtual' })
  if (!plant) return null
  const sp = SPECIES[plant.species]
  const posture = postureOf(plant, s.health)
  const left = completedAt(plant) - life.now
  return (
    <PaperGround>
      <Hero species={sp} stage={life.stage} posture={posture} />
      <TitleBlock species={sp} meta={[t(dayText(life.day)), t(modeName(plant.mode)), t(`${formatDate(plant.sownAt, lang)}播种`, `Sown ${formatDate(plant.sownAt, lang)}`)]} />

      {life.hesitation > 0 ? (
        <Section className="mt-7">
          <div className="border-l border-umber/40 pl-4">
            <p className="text-[13px] font-light tracking-[0.14em] text-umber [:lang(en)_&]:tracking-[0.02em]">{t('萌芽犹豫期', 'Hesitation period')}</p>
            <p className="mt-1 text-[12px] font-light leading-[1.8] tracking-[0.04em] text-ink-soft">
              {t(`还有 ${leftText(life.hesitation).zh}。在此之前可以收回种子，重新选择；之后它将正式扎根，直至自然完成。`, `${leftText(life.hesitation).en} left. Until then you may take the seed back and choose again; after that it takes root until its life completes.`)}
            </p>
            {!plant.giftPending && (
              <button type="button" onClick={() => a.sheet({ kind: 'retract', id })} className="mt-2 py-1 text-[12px] font-light tracking-[0.2em] text-ink transition hover:text-umber [:lang(en)_&]:tracking-[0.02em]">
                {t('收回种子，重新选择', 'Take back the seed')}
              </button>
            )}
          </div>
        </Section>
      ) : (
        <Section className="mt-7">
          <Note className="border-l border-ink/15 pl-4">
            {t('已正式扎根，将陪你走完全程，直至自然完成。', 'Rooted. It stays with you until its life completes.')}
          </Note>
        </Section>
      )}

      <Section title={t('向日葵的旅程', 'The sunflower’s journey')} className="mt-9">
        <p className="mb-4 text-[12.5px] font-light leading-[1.8] tracking-[0.05em] text-ink-soft">{t('看看植物走到了哪个阶段，也回望近期姿态的变化。', 'See which stage your plant has reached and how its posture has changed recently.')}</p>
        <LifeTrack species={sp} stage={life.stage} round={1} />
        <p className="mt-5 text-[12.5px] font-light leading-[1.8] tracking-[0.05em] text-ink">{t(sp.stages[life.stage].line)}</p>
        <LifeThread progress={life.progress} className="mt-6" />
        <p className="mt-3 flex justify-between text-[10.5px] font-light tracking-[0.12em] text-ink-faint [:lang(en)_&]:tracking-[0.02em]">
          <span>{t(dayText(life.day))}</span>
          <span>{t(daysLeftText(left))}</span>
        </p>
      </Section>

      <Section title={t('此刻的姿态', 'Posture today')} className="mt-9">
        <PostureLine id={posture} />
      </Section>

      {plant.giftPending && (
        <Section title={t('赠花邀请待处理', 'Gift invitation pending')} className="mt-9">
          <Note>{t('这株花暂时停留在赠出时的阶段和姿态。对方接受前，你可以撤回；邀请有效期为 7 天。', 'This plant stays at the stage and posture it had when gifted. You can withdraw before acceptance; the invitation is valid for 7 days.')}</Note>
          <Row label={t('管理赠花邀请', 'Manage gift invitation')} hint={t('查看链接或撤回邀请', 'View the link or withdraw it')} onClick={() => a.push({ name: 'shares', plant: id })} />
        </Section>
      )}

      {plant.giftOrigin && (
        <Section title={t('赠花分享', 'Gift sharing')} className="mt-9">
          <Row
            label={t('让赠花的人在窗台看见这株花', 'Let the person who gifted it see this plant')}
            hint={plant.giftOrigin.shareEnabled ? t('已开启 · 可随时关闭', 'On · you can turn it off at any time') : t('暂未分享 · 只有你能看见', 'Off · only you can see it')}
            right={<Toggle label={t('窗台分享', 'Windowsill sharing')} on={plant.giftOrigin.shareEnabled} onChange={(v) => a.setGiftShareEnabled(plant.id, v)} />}
          />
          <Note className="mt-2">{t('只分享植物图片、生长阶段和姿态，不会分享你的步数、睡眠、心率等健康数据。', 'Only the plant image, growth stage and posture are shared — never your steps, sleep, heart rate or other health data.')}</Note>
        </Section>
      )}

      {!plant.giftOrigin && (
        <Section title={t('赠花', 'Gift this plant')} className="mt-9">
          {plant.giftPending ? (
            <Row
              label={t('赠花邀请已发出', 'Gift invitation sent')}
              hint={t('等待对方接受 · 7 天内有效', 'Waiting for acceptance · valid for 7 days')}
              onClick={() => a.push({ name: 'shares', plant: id })}
            />
          ) : (
            <Row
              label={t('赠送这株植物', 'Gift this plant')}
              hint={t('把亲手养护的植物送给重要的人', 'Send a plant you have cared for to someone important')}
              onClick={() => a.sheet({ kind: 'composer', id })}
            />
          )}
        </Section>
      )}

      <Section className="mt-6 pb-[max(40px,5cqh)]">
        <Row label={t('静静看一会儿', 'Spend a quiet moment')} hint={t('停下来，看看植物，随光慢慢呼吸', 'Pause, watch your plant and breathe with the light')} onClick={() => a.push({ name: 'sit', id })} />
        <Row label={t('生命档案', 'Life archive')} hint={t('记录持续更新中', 'Record is updated as it grows')} onClick={() => a.push({ name: 'archive', id })} />
        <Row label={t('生长模式', 'Growth mode')} hint={t('播种时选定，扎根后不再改变。', 'Chosen when sown; fixed once rooted.')} value={t(modeName(plant.mode))} />
      </Section>
    </PaperGround>
  )
}

/* ——— life archive ——— */

function weekday(at: number): Text {
  const d = new Date(at)
  return { zh: '日一二三四五六'[d.getDay()], en: d.toLocaleDateString('en-GB', { weekday: 'narrow' }) }
}

function Timeline({ species, g, stage, complete, posture = 'poised' }: { species: Species; g: Sown; stage: number; complete: boolean; posture?: PostureId }) {
  const { t, lang } = useT()
  return (
    <ol className="relative mt-8 px-8">
      <span aria-hidden className="absolute bottom-6 left-[39px] top-2 w-px bg-gradient-to-b from-ink/20 via-ink/15 to-transparent" />
      {species.stages.map((st, i) => {
        const state = complete || i < stage ? 'past' : i === stage ? 'now' : 'later'
        const art = artFor(species, i, posture)
        // a close-up from another stage's painting, labelled as such
        const partial = !art && state !== 'later' ? species.details?.[i] : undefined
        return (
          <li key={st.id} className={`relative flex gap-5 pb-8 ${state === 'later' ? 'opacity-45' : ''}`}>
            <span aria-hidden className={`relative z-10 mt-[7px] h-[7px] w-[7px] shrink-0 rounded-full ${state === 'now' ? 'bg-umber shadow-[0_0_0_5px_rgba(236,196,120,.3)]' : state === 'past' ? 'bg-umber/55' : 'border border-ink/30 bg-paper'}`} />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline justify-between gap-3">
                <span className={`text-[15px] font-light tracking-[0.2em] [:lang(en)_&]:tracking-[0.02em] ${state === 'now' ? 'text-umber' : 'text-ink'}`}>{t(st.name)}</span>
                <span className="text-[11px] font-light tracking-[0.08em] text-ink-faint">{state === 'later' ? t('尚未到来', 'Yet to come') : formatDate(stageStart(g, i), lang)}</span>
              </p>
              <p className="mt-1 text-[12.5px] font-light leading-[1.8] tracking-[0.04em] text-ink-soft">{t(st.line)}</p>
              {state !== 'later' &&
                (art ? (
                  <ArtDetail art={art} at={{ ...art.focus, zoom: 2.2 }} className="mt-3 aspect-square w-[46%] rounded-[2px] bg-paper-deep/50" />
                ) : partial ? (
                  <figure className="mt-3 w-[46%]">
                    <ArtDetail art={species.art} at={partial} className="aspect-square w-full rounded-[2px] bg-paper-deep/50" />
                    <figcaption className="mt-1.5 text-[10px] font-light leading-snug tracking-[0.06em] text-ink-faint">{t('花蕾特写，取自盛放画作；整株画作待补', 'Bud close-up from the Blooming painting; whole-plant artwork pending')}</figcaption>
                  </figure>
                ) : (
                  <StageThumb species={species} stage={i} posture={posture} className="mt-3 aspect-square w-[30%] rounded-[2px]" />
                ))}
            </div>
          </li>
        )
      })}
      {complete && (
        <li className="relative flex gap-5 pb-4">
          <span aria-hidden className="relative z-10 mt-[7px] h-[7px] w-[7px] shrink-0 rounded-full border border-umber/60 bg-paper" />
          <div>
            <p className="flex items-baseline gap-3">
              <span className="text-[15px] font-light tracking-[0.2em] text-umber [:lang(en)_&]:tracking-[0.02em]">{t('自然完成', 'Completed')}</span>
              <span className="text-[11px] font-light text-ink-faint">{formatDate(completedAt(g), lang)}</span>
            </p>
            <p className="mt-1 text-[12.5px] font-light leading-[1.8] tracking-[0.04em] text-ink-soft">{t('把整个夏天，收进了种子里。', 'It kept the whole summer in its seeds.')}</p>
          </div>
        </li>
      )}
    </ol>
  )
}

function PostureWords({ postures, end, current }: { postures: PostureId[]; end: number; current?: boolean }) {
  const { t } = useT()
  return (
    <>
      <div className="flex justify-between pt-2">
        {postures.map((p, i) => {
          const x = POSTURES.find((q) => q.id === p)!
          const last = i === postures.length - 1
          return (
            <div key={i} className="flex flex-col items-center gap-2">
              <span className="text-[10.5px] font-light text-ink-faint">{t(weekday(end - (postures.length - 1 - i) * 86400000))}</span>
              <span className={`text-[12px] font-light tracking-[0.1em] [:lang(en)_&]:text-[10.5px] [:lang(en)_&]:tracking-normal ${last && current ? 'text-umber' : 'text-ink-soft'}`}>{t(x.name, x.en)}</span>
            </div>
          )
        })}
      </div>
      <Note className="mt-4">{t('姿态只是映照，没有好坏之分。', 'Postures are reflections, none better than another.')}</Note>
    </>
  )
}

function GrowingArchive({ id }: { id: string }) {
  const { s } = useStore()
  const { t } = useT()
  const plant = s.plants.find((p) => p.id === id)!
  const life = useLife(plant)
  const sp = SPECIES[plant.species]
  const seed = plant.id.split('').reduce((n, c) => n + c.charCodeAt(0), 0)
  const n = Math.min(7, life.day)
  const week: PostureId[] = Array.from({ length: n }, (_, i) => (i === n - 1 ? plant.posture : POSTURES[(seed + i * 7 + (i % 3)) % 3].id))
  return (
    <PaperGround>
      <PageHead title={t('生命档案', 'Life archive')} sub={`${t(sp.name)} · ${t('记录持续更新中', 'Record is updated as it grows')} · ${t(dayText(life.day))}`} />
      <div className="mt-6 px-8">
        <LifeThread progress={life.progress} />
        <p className="mt-3 text-[11px] font-light tracking-[0.1em] text-ink-faint [:lang(en)_&]:tracking-[0.02em]">
          {t(`${modeName(plant.mode).zh} · 约${zhNumber(CYCLE_DAYS[plant.mode])}日一生`, `${modeName(plant.mode).en} · about ${CYCLE_DAYS[plant.mode]} days in all`)}
        </p>
      </div>
      <Timeline species={sp} g={plant} stage={life.stage} complete={false} posture={postureOf(plant, s.health)} />
      {s.health.connected && (
        <Section title={t('这几日的姿态', 'Postures lately')}>
          <PostureWords postures={week} end={life.now} current />
        </Section>
      )}
      <Note className="px-8 pb-[max(40px,5cqh)] pt-8">{t('档案会在它自然完成后完整保存，永久保留，不占用种植位。', 'When its life completes the archive is kept whole, forever, using no place.')}</Note>
    </PaperGround>
  )
}

function CompletedArchive({ entry }: { entry: ArchiveEntry }) {
  const { t, lang } = useT()
  const sp = SPECIES[entry.species]
  const days = CYCLE_DAYS[entry.mode]
  const posture = entry.postures[entry.postures.length - 1] ?? 'poised'
  return (
    <PaperGround>
      <Hero species={sp} stage={sp.stages.length - 1} posture={posture} complete height={46} />
      <div className="relative z-10 -mt-6 px-8">
        <p className="text-[11px] font-light tracking-[0.3em] text-ink-faint [:lang(en)_&]:tracking-[0.06em]">{t('生命档案 · 已自然完成', 'Life archive · completed')}</p>
        <p className="mt-2 text-[24px] font-light tracking-[0.24em] text-ink [:lang(en)_&]:font-latin [:lang(en)_&]:text-[30px] [:lang(en)_&]:italic [:lang(en)_&]:tracking-normal">{t(sp.name)}</p>
        <p className="mt-2 text-[12px] font-light tracking-[0.1em] text-ink-soft [:lang(en)_&]:tracking-[0.02em]">
          {formatDate(entry.sownAt, lang)} — {formatDate(entry.completedAt, lang)} · {t(`完整的${zhNumber(days)}日`, `${days} whole days`)} · {t(modeName(entry.mode))}
        </p>
      </div>
      {entry.giftOrigin && (
        <Section title={t('赠花记录', 'Gift record')} className="mt-6">
          <p className="text-[12.5px] font-light tracking-[0.08em] text-ink-soft">
            {t(`这株花最初由 ${t(entry.giftOrigin.owner.name)} 赠送，于 ${formatDate(entry.giftOrigin.receivedAt, lang)} 进入你的花园。`, `Originally gifted by ${t(entry.giftOrigin.owner.name)}, and joined your garden on ${formatDate(entry.giftOrigin.receivedAt, lang)}.`)}
          </p>
        </Section>
      )}
      <Timeline species={sp} g={entry} stage={5} complete posture={posture} />
      <Section title={t('最后几日的姿态', 'Its last days')}>
        <PostureWords postures={entry.postures} end={entry.completedAt} />
      </Section>
      {entry.windows > 0 && (
        <Section title={t('窗', 'Windows')} className="mt-8">
          <p className="text-[13px] font-light tracking-[0.1em] text-ink-soft">{t(`曾为它打开 ${entry.windows} 扇窗`, `${entry.windows} window${entry.windows > 1 ? 's were' : ' was'} opened onto it`)}</p>
        </Section>
      )}
      <Note className="px-8 pb-[max(40px,5cqh)] pt-8">{t('植物完成生长后，完整记录会保留在生命档案中，不占用种植位。', 'When a plant completes its life, its full record stays in the archive and uses no planting place.')}</Note>
    </PaperGround>
  )
}

export function ArchiveView({ id }: { id: string }) {
  const { s } = useStore()
  if (s.plants.some((p) => p.id === id)) return <GrowingArchive id={id} />
  const entry = s.archives.find((e) => e.id === id)
  return entry ? <CompletedArchive entry={entry} /> : null
}

export function ArchiveList() {
  const { s, a } = useStore()
  const { t, lang } = useT()
  return (
    <PaperGround>
      <PageHead title={t('回看植物的生长', 'Look back on its growth')} sub={t('查看植物从播种到完成生长的记录。', 'See the record from sowing to the end of its life.')} />
      {s.plants.length > 0 && (
        <Section title={t('记录持续更新中', 'Record is updated as it grows')} className="mt-8">
          {s.plants.map((p) => (
            <GrowingRow key={p.id} id={p.id} />
          ))}
        </Section>
      )}
      <Section title={t('已自然完成', 'Completed')} className="mt-8 pb-[max(40px,5cqh)]">
        {s.archives.length ? (
          s.archives.map((e) => {
            const sp = SPECIES[e.species]
            return (
              <button key={e.id} type="button" onClick={() => a.push({ name: 'archive', id: e.id })} className="pt-hair relative flex w-full items-center gap-5 py-4 text-left transition-opacity duration-500 hover:opacity-75">
                <StageThumb species={sp} stage={sp.stages.length - 1} posture={e.postures[e.postures.length - 1] ?? 'poised'} className="aspect-square w-[64px] shrink-0 rounded-[2px] bg-paper-deep/60" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-light tracking-[0.2em] text-ink [:lang(en)_&]:tracking-[0.02em]">{t(sp.name)}</span>
                  <span className="mt-1 block text-[11.5px] font-light tracking-[0.06em] text-ink-soft">
                    {formatDate(e.sownAt, lang)} — {formatDate(e.completedAt, lang)} · {t(`${zhNumber(CYCLE_DAYS[e.mode])}日`, `${CYCLE_DAYS[e.mode]} days`)}
                  </span>
                </span>
              </button>
            )
          })
        ) : (
          <Note className="py-4">{t('这里还没有生长记录。随着植物不断生长，属于它的记录会留在这里。', 'There are no growth records yet. As your plant continues to grow, its story will be kept here.')}</Note>
        )}
      </Section>
      {s.giftRecords.length > 0 && (
        <Section title={t('赠出记录', 'Gifts given')} className="mt-8 pb-[max(40px,5cqh)]">
          {s.giftRecords.map((gift) => {
            const sp = SPECIES[gift.species]
            return (
              <div key={gift.id} className="pt-hair relative flex items-center gap-5 py-4">
                <StageThumb species={sp} stage={gift.stage} posture={gift.posture} className="aspect-square w-[64px] shrink-0 rounded-[2px] bg-paper-deep/60" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-light tracking-[0.2em] text-ink">{t(sp.name)}</span>
                  <span className="mt-1 block text-[11.5px] font-light tracking-[0.06em] text-ink-soft">
                    {t(sp.stages[gift.stage].name)} · {t(`赠出于 ${formatDate(gift.giftedAt, lang)}`, `Gifted ${formatDate(gift.giftedAt, lang)}`)}
                  </span>
                  <span className="mt-1 block text-[11px] font-light tracking-[0.05em] text-ink-faint">{t('你的记录停留在赠出的这一刻', 'Your record stays at the moment it left')}</span>
                </span>
              </div>
            )
          })}
        </Section>
      )}
    </PaperGround>
  )
}

function GrowingRow({ id }: { id: string }) {
  const { s, a } = useStore()
  const { t } = useT()
  const plant = s.plants.find((p) => p.id === id)!
  const life = useLife(plant)
  const sp = SPECIES[plant.species]
  return (
    <button type="button" onClick={() => a.push({ name: 'archive', id })} className="pt-hair relative flex w-full items-center gap-5 py-4 text-left transition-opacity duration-500 hover:opacity-75">
      <StageThumb species={sp} stage={life.stage} posture={postureOf(plant, s.health)} className="aspect-square w-[64px] shrink-0 rounded-[2px] bg-paper-deep/60" />
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-light tracking-[0.2em] text-ink [:lang(en)_&]:tracking-[0.02em]">{t(sp.name)}</span>
        <span className="mt-1 block text-[11.5px] font-light tracking-[0.06em] text-ink-soft">
          <span className="text-umber">{t(sp.stages[life.stage].name)}</span> · {t(dayText(life.day))}
        </span>
        <LifeThread progress={life.progress} className="mt-3" />
      </span>
    </button>
  )
}

/* ——— sit a while ——— */

export function Sit({ id }: { id: string }) {
  const { s, a } = useStore()
  const { t } = useT()
  const plant = s.plants.find((p) => p.id === id)
  const life = useLife(plant ?? { sownAt: 0, mode: 'virtual' })
  const [min, setMin] = useState(0)
  useEffect(() => {
    const iv = window.setInterval(() => setMin((m) => m + 1), 60000)
    return () => window.clearInterval(iv)
  }, [])
  if (!plant) return null
  const sp = SPECIES[plant.species]
  return (
    <button type="button" onClick={a.pop} className="absolute inset-0 block cursor-default text-left [container-type:size]" aria-label={t('轻触返回', 'Touch to return')}>
      <StagePicture species={sp} stage={life.stage} posture={postureOf(plant, s.health)} scale={1.04} mist={30}>
        <div className="pt-arrive-late absolute inset-x-0 bottom-[max(48px,6cqh)] text-center">
          <p className="text-[13px] font-light tracking-[0.5em] text-ink-soft [:lang(en)_&]:tracking-[0.12em]">{t('随光呼吸', 'Breathe with the light')}</p>
          <p className="mt-3 text-[10.5px] font-light tracking-[0.3em] text-ink-faint [:lang(en)_&]:tracking-[0.06em]">
            {min > 0 ? t(`已静坐${zhNumber(min)}分钟`, `${min} min`) : t('轻触任意处返回', 'Touch anywhere to return')}
          </p>
        </div>
      </StagePicture>
    </button>
  )
}

/* ——— my plants (growing) ——— */

export function PlantsList() {
  const { s, a } = useStore()
  const { t } = useT()
  const full = usedOf(s) >= capacityOf(s)
  return (
    <PaperGround>
      <PageHead title={t('我的植物', 'My plants')} sub={t(`种植位 ${usedOf(s)} / ${capacityOf(s)} · 窗台观看 ${s.window.length} 株（不占种植位）`, `Places ${usedOf(s)} / ${capacityOf(s)} · ${s.window.length} watched on your window (no place used)`)} />
      <Section className="mt-6">
        {s.plants.map((p, i) => (
          <div
            key={p.id}
            onClick={() => {
              a.patch({ gardenIndex: i })
              a.push({ name: 'plant', id: p.id })
            }}
          >
            <GrowingRow id={p.id} />
          </div>
        ))}
        {!s.plants.length && <Note className="py-4">{t('花园里还没有正在生长的植物。', 'Nothing is growing in your garden yet.')}</Note>}
      </Section>
      <div className="px-8 pb-[max(40px,5cqh)] pt-10">
        <InkButton onClick={() => a.sheet(full ? { kind: 'capacity', reason: 'sow' } : { kind: 'sow' })}>{t('播下一粒种子', 'Sow a seed')}</InkButton>
        {full && <Note className="mt-2">{t('种植位已满', 'Every place is taken')}</Note>}
      </div>
    </PaperGround>
  )
}

/* ——— a plant watched on my window (read only) ——— */

export function WindowPlantView({ id }: { id: string }) {
  const { s, a } = useStore()
  const { t, lang } = useT()
  const plant = s.window.find((w) => w.id === id)
  const life = useLife(plant ?? { sownAt: 0, mode: 'virtual' })
  if (!plant) return null
  const sp = SPECIES[plant.species]
  const updatedAt = plant.updatedAt ?? plant.placedAt
  return (
    <PaperGround>
      <Hero species={sp} stage={life.stage} posture={plant.posture} />
      <TitleBlock species={sp} meta={[t(sp.stages[life.stage].name)]} />
      <Section title={t('此刻的姿态', 'Posture now')} className="mt-8">
        <PostureLine id={plant.posture} />
      </Section>
      <Section title={t('最近更新', 'Last updated')} className="mt-6">
        <p className="text-[12.5px] font-light tracking-[0.08em] text-ink-soft">{formatDate(updatedAt, lang)}</p>
      </Section>
      <Section className="mt-6 pb-[max(40px,5cqh)]">
        <Row
          label={t('从窗台移除', 'Remove from windowsill')}
          hint={t('只关闭你这边的观看，不影响植物主人的花园。', 'This only ends your view; the plant remains in its owner’s garden.')}
          tone="quiet"
          onClick={() => a.sheet({ kind: 'removeView', id })}
        />
        <Note className="mt-4">{t('窗台只展示植物图片、生长阶段、姿态和最近更新时间。植物主人可以随时关闭分享，你也可以随时移除。', 'The windowsill shows only the plant image, growth stage, posture and last updated time. The owner can stop sharing at any time, and you can remove it whenever you wish.')}</Note>
      </Section>
    </PaperGround>
  )
}
