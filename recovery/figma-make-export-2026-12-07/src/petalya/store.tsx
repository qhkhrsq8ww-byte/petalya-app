import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang, Text } from './i18n'
import { completedAt, DAY, FREE_SLOTS, HOUR, PORCH, hesitationLeft, lifespan, normalizeMode, progressOf, visualStageOf, type Mode } from './lifecycle'
import type { PostureId } from './postures'
import type { SpeciesId } from './species'

export type { Mode }

/** A plant growing in my garden. Its stage is never stored — only when it was sown. */
export type OwnedPlant = {
  id: string
  species: SpeciesId
  mode: Mode
  sownAt: number
  posture: PostureId
  /** Legacy field retained for local-demo migration; V1 uses one gift invitation at a time. */
  shares: Share[]
  /** the rooting moment (24h) has been witnessed */
  rootedSeen: boolean
  /** The original giver and the recipient's independent windowsill consent. */
  giftOrigin?: GiftOrigin
  /** Frozen while a gift invitation is awaiting acceptance. */
  giftPending?: { shareId: string; sentAt: number; stage: number; posture: PostureId }
}

/** Gift invitation metadata kept with the sender's plant until acceptance, withdrawal or expiry. */
export type Share = {
  id: string
  createdAt: number
  note: string
  signature: string
  /** Legacy gift marker used to identify a gift invitation. */
  gift: boolean
  status: 'pending' | 'accepted'
  /** private label for the sender (a name, or the email it was sent to) */
  label?: string
  email?: string
  stage?: number
  posture?: PostureId
  expiresAt?: number
  /** A permanent planting place included as part of this gift. */
  giftPlace?: boolean
}

/** Who opened a window — only the signature they chose for that invitation. */
export type Owner = { name: Text; place?: Text }

export type GiftOrigin = { owner: Owner; receivedAt: number; shareEnabled: boolean }

/** A plant someone has gifted to me and chosen to share on my windowsill; viewing uses no planting place. */
export type WindowPlant = {
  id: string
  owner: Owner
  species: SpeciesId
  mode: Mode
  sownAt: number
  posture: PostureId
  note?: Text
  placedAt: number
  /** Most recent plant-state update visible on the window. */
  updatedAt?: number
  /** legacy revocation marker; revoked windows are removed immediately */
  revokedAt?: number
}

/** A gift invitation: a still preview until accepted. It remains available for seven days and uses no planting place. */
export type Invite = Omit<WindowPlant, 'placedAt' | 'revokedAt'> & { arrivedAt: number; gift: boolean; giftPlace?: boolean }

/** Life archives are kept forever and never use a planting place. */
export type ArchiveEntry = {
  id: string
  species: SpeciesId
  mode: Mode
  sownAt: number
  completedAt: number
  postures: PostureId[]
  /** Kept with the recipient's complete life record when this plant was gifted. */
  giftOrigin?: GiftOrigin
}

export type GiftRecord = { id: string; species: SpeciesId; mode: Mode; sownAt: number; stage: number; posture: PostureId; giftedAt: number; recipient: string; giftPlace?: boolean }

export type Purchase = { id: string; at: number; for: 'me' | 'gift'; giftInviteId?: string; status?: 'pending' | 'redeemed' | 'refunded' }

export type Route =
  | { name: 'plant'; id: string }
  | { name: 'sit'; id: string }
  | { name: 'archive'; id: string }
  | { name: 'archives' }
  | { name: 'plants' }
  | { name: 'windowPlant'; id: string }
  | { name: 'delivery'; plant: string; share: string }
  | { name: 'shares'; plant: string }
  | { name: 'porch' }
  | { name: 'sharing' }
  | { name: 'slots' }
  | { name: 'settings' }
  | { name: 'health' }
  | { name: 'privacy' }
  | { name: 'notifications' }
  | { name: 'account' }
  | { name: 'rules' }

export type Sheet =
  | { kind: 'permission' }
  | { kind: 'revoke' }
  | { kind: 'sow' }
  | { kind: 'retract'; id: string }
  | { kind: 'composer'; id: string }
  | { kind: 'closeShare'; plant: string; share: string }
  | { kind: 'removeView'; id: string }
  | { kind: 'receive' }
  | { kind: 'giftConsent'; plantId: string }
  | { kind: 'capacity'; reason: 'sow' | 'porch'; invite?: string }
  | { kind: 'buySelf'; invite?: string; acceptIncoming?: boolean }
  | null

export type Moment = { kind: 'rooted' | 'complete'; id: string } | null

export type OnboardingStep = 'brand' | 'seed' | 'rhythm' | 'link' | 'growth' | 'meet'

export type Scenario = 'new' | 'sown' | 'returning'

function initial(scenario: Scenario) {
  const now = Date.now()
  const returning = scenario === 'returning'
  const plants: OwnedPlant[] =
    scenario === 'returning'
      ? [
          {
            id: 'p-sun',
            species: 'sunflower',
            mode: 'natural',
            sownAt: now - 23 * DAY - 5 * HOUR,
            posture: 'poised',
            rootedSeen: true,
            shares: [],
          },
        ]
      : scenario === 'sown'
        ? [{ id: 'p-new', species: 'sunflower', mode: 'natural', sownAt: now - 3 * HOUR, posture: 'poised', shares: [], rootedSeen: false }]
        : []
  const zhouSown = now - 119 * DAY - 10 * HOUR // completed ten hours ago
  return {
    onboarded: scenario !== 'new',
    step: 'brand' as OnboardingStep,
    draft: { mode: null as Mode | null, posture: null as PostureId | null },
    tab: 'garden' as 'garden' | 'window',
    stack: [] as Route[],
    plants,
    window: returning
      ? ([
          { id: 'w-linxi', owner: { name: { zh: '林夕', en: 'Lin Xi' }, place: { zh: '杭州', en: 'Hangzhou' } }, species: 'sunflower', mode: 'natural', sownAt: now - 60 * DAY, posture: 'flourishing', note: { zh: '今早它又转向了窗口。', en: 'It turned to the window again this morning.' }, placedAt: now - 30 * DAY },
          { id: 'w-zhou', owner: { name: { zh: '周以安', en: 'Zhou Yi’an' } }, species: 'sunflower', mode: 'natural', sownAt: zhouSown, posture: 'resting', note: { zh: '谢谢你一路看着它。', en: 'Thank you for watching it all the way.' }, placedAt: now - 20 * DAY },
          { id: 'w-qiu', owner: { name: { zh: '秋禾', en: 'Qiu He' }, place: { zh: '成都', en: 'Chengdu' } }, species: 'sunflower', mode: 'natural', sownAt: now - 30 * DAY, posture: 'poised', placedAt: now - 9 * DAY, revokedAt: now - 5 * HOUR },
        ] as WindowPlant[])
      : [],
    porch: returning
      ? ([
          { id: 'i-mira', owner: { name: { zh: 'Mira', en: 'Mira' }, place: { zh: '里斯本', en: 'Lisbon' } }, species: 'sunflower', mode: 'natural', sownAt: now - 12 * DAY, posture: 'poised', note: { zh: '想让你也看看它。', en: 'I wanted you to see it too.' }, arrivedAt: now - 11 * HOUR, gift: false },
          { id: 'i-he', owner: { name: { zh: '阿禾', en: 'He' } }, species: 'sunflower', mode: 'natural', sownAt: now - 20 * DAY, posture: 'flourishing', arrivedAt: now - 76 * HOUR, gift: false },
        ] as Invite[])
      : [],
    giftRecords: [] as GiftRecord[],
    archives: returning
      ? ([
          {
            id: 'a-first',
            species: 'sunflower',
            mode: 'natural',
            sownAt: now - 130 * DAY,
            completedAt: now - 11 * DAY,
            postures: ['poised', 'flourishing', 'resting', 'poised', 'flourishing'],
          },
        ] as ArchiveEntry[])
      : [],
    purchases: returning ? ([{ id: 'b-1', at: now - 40 * DAY, for: 'me' }] as Purchase[]) : ([] as Purchase[]),
    /** permanent places received with invitations */
    received: 0,
    /** an invitation link just opened (receive modal) */
    incoming: null as Invite | null,
    /** the name I sign invitations with, remembered */
    signature: returning ? '小满' : '',
    gardenIndex: 0,
    windowIndex: 0,
    windowHidden: false,
    health: {
      connected: returning,
      since: returning ? now - 60 * DAY : (null as number | null),
      types: { activity: true, sleep: true, heart: false },
    },
    notify: { stage: true, window: true, porch: true, quiet: true },
    privacy: { stage: true, posture: true, days: true, notes: true },
    sheet: null as Sheet,
    moment: null as Moment,
    toast: null as { text: Text; key: number } | null,
    /** real time, refreshed while the app is open */
    tick: now,
    /** simulated time for review (demo only) */
    offset: 0,
  }
}

export type State = ReturnType<typeof initial>

export const nowOf = (s: State) => s.tick + s.offset
export const capacityOf = (s: State) => FREE_SLOTS + s.purchases.filter((p) => p.for === 'me').length + s.received
export const usedOf = (s: State) => s.plants.length
export const hasRoom = (s: State) => usedOf(s) < capacityOf(s)

const STORAGE_KEY = 'petalya.demo.state.v1'

function useStoreValue(scenario: Scenario) {
  const [s, set] = useState<State>(() => initial(scenario))
  const [hydrated, setHydrated] = useState(false)

  // Restore only this browser's demo state. Transient overlays and the review
  // clock are deliberately reset; the plant's sowing timestamps are preserved.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as { version?: number; state?: Partial<State> }
        const value = saved.state
        const valid =
          saved.version === 1 &&
          value &&
          typeof value.onboarded === 'boolean' &&
          Array.isArray(value.plants) &&
          Array.isArray(value.window) &&
          Array.isArray(value.porch) &&
          Array.isArray(value.archives) &&
          Array.isArray(value.purchases)
        if (valid && value) {
          set((current) => ({
            ...current,
            ...value,
            draft: value.draft ? { ...value.draft, mode: value.draft.mode ? normalizeMode(value.draft.mode) : null } : current.draft,
            plants: (value.plants ?? current.plants).map((plant) => ({ ...plant, mode: normalizeMode(plant.mode) })),
            window: (value.window ?? current.window).map((plant) => ({ ...plant, mode: normalizeMode(plant.mode) })),
            porch: (value.porch ?? current.porch).map((invite) => ({ ...invite, mode: normalizeMode(invite.mode) })),
            archives: (value.archives ?? current.archives).map((entry) => ({ ...entry, mode: normalizeMode(entry.mode) })),
            giftRecords: (value.giftRecords ?? current.giftRecords).map((entry) => ({ ...entry, mode: normalizeMode(entry.mode) })),
            tick: Date.now(),
            offset: 0,
            stack: [],
            sheet: null,
            moment: null,
            toast: null,
          }))
        }
      }
    } catch {
      // A blocked or malformed local store must never prevent the demo opening.
    } finally {
      setHydrated(true)
    }
  }, [scenario])

  useEffect(() => {
    if (!hydrated) return
    const { stack: _stack, sheet: _sheet, moment: _moment, toast: _toast, tick: _tick, offset: _offset, ...durable } = s
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, state: durable }))
    } catch {
      // Private browsing / storage quota failures leave the in-memory demo usable.
    }
  }, [s, hydrated])

  useEffect(() => {
    const id = window.setInterval(() => set((p) => ({ ...p, tick: Date.now() })), 20_000)
    return () => window.clearInterval(id)
  }, [])

  const actions = useMemo(() => {
    const patch = (p: Partial<State> | ((s: State) => Partial<State>)) => set((prev) => ({ ...prev, ...(typeof p === 'function' ? p(prev) : p) }))
    const toastOf = (zh: string, en: string) => ({ text: { zh, en }, key: Date.now() + Math.random() })
    const newPlant = (mode: Mode, now: number, posture: PostureId = 'poised'): OwnedPlant => ({ id: `p-${now}`, species: 'sunflower', mode, sownAt: now, posture, shares: [], rootedSeen: false })
    const plantFromGift = (inv: Invite, acceptedAt: number): OwnedPlant => {
      // The invitation is frozen at the moment it was sent. Shift its timeline
      // forward so waiting to accept cannot advance or skip the inherited stage.
      const inheritedProgress = progressOf(inv, inv.arrivedAt)
      return {
        id: `p-gift-${inv.id}`,
        species: inv.species,
        mode: inv.mode,
        sownAt: acceptedAt - inheritedProgress * lifespan(inv),
        posture: inv.posture,
        shares: [],
        rootedSeen: true,
        giftOrigin: { owner: inv.owner, receivedAt: acceptedAt, shareEnabled: false },
      }
    }

    return {
      patch,
      toast: (text: Text) => patch({ toast: { text, key: Date.now() } }),
      reset: (sc: Scenario) => set(initial(sc)),
      push: (r: Route) => patch((p) => ({ stack: [...p.stack, r], sheet: null })),
      pop: () => patch((p) => ({ stack: p.stack.slice(0, -1) })),
      setTab: (tab: 'garden' | 'window') => patch({ tab, stack: [] }),
      sheet: (sheet: Sheet) => patch({ sheet }),
      step: (step: OnboardingStep) => patch({ step }),
      draft: (d: Partial<State['draft']>) => patch((p) => ({ draft: { ...p.draft, ...d } })),

      /* ——— sowing, hesitation, rooting ——— */
      finishOnboarding: () =>
        patch((p) => {
          const plant = newPlant(p.draft.mode ?? 'natural', nowOf(p), p.draft.posture ?? 'poised')
          return { onboarded: true, plants: [plant, ...p.plants], gardenIndex: 0, tab: 'garden', stack: [], toast: toastOf('种子已播下 · 24 小时内可以收回', 'Seed sown · you can take it back within 24 hours') }
        }),
      sow: (mode: Mode) =>
        patch((p) => {
          if (!hasRoom(p)) return { sheet: { kind: 'capacity', reason: 'sow' } }
          const plants = [...p.plants, newPlant(mode, nowOf(p))]
          return { plants, gardenIndex: plants.length - 1, tab: 'garden', stack: [], sheet: null, toast: toastOf('种子已播下 · 24 小时内可以收回', 'Seed sown · you can take it back within 24 hours') }
        }),
      /** Only within the first 24h. Leaves no archive; the place is free again. */
      retract: (id: string) =>
        patch((p) => {
          const plant = p.plants.find((x) => x.id === id)
          if (!plant || plant.giftPending || hesitationLeft(plant, nowOf(p)) <= 0) return { sheet: null }
          const plants = p.plants.filter((x) => x.id !== id)
          return { plants, gardenIndex: 0, stack: [], tab: 'garden', sheet: { kind: 'sow' }, toast: toastOf('种子已收回，可以重新选择', 'Seed taken back — choose again') }
        }),
      markRooted: (id: string) => patch((p) => ({ plants: p.plants.map((x) => (x.id === id ? { ...x, rootedSeen: true } : x)), moment: null })),

      /* ——— natural completion → archive ——— */
      archive: (id: string) =>
        patch((p) => {
          const plant = p.plants.find((x) => x.id === id)
          if (!plant) return { moment: null }
          const entry: ArchiveEntry = {
            id: `a-${plant.id}`,
            species: plant.species,
            mode: plant.mode,
            sownAt: plant.sownAt,
            completedAt: completedAt(plant),
            postures: ['poised', plant.posture, 'resting', 'flourishing', plant.posture],
            giftOrigin: plant.giftOrigin,
          }
          const plants = p.plants.filter((x) => x.id !== id)
          return {
            plants,
            archives: [entry, ...p.archives],
            gardenIndex: 0,
            moment: null,
            tab: 'garden',
            stack: [{ name: 'archive', id: entry.id }],
            toast: toastOf('已收入生命档案 · 空出一个种植位', 'Kept in your life archive · a place is free'),
          }
        }),
      /** Remove a windowsill plant immediately when sharing is revoked or its life completes. */
      releaseWindows: (ids: string[]) =>
        patch((p) => ({
          window: p.window.filter((w) => !ids.includes(w.id)),
          windowIndex: 0,
          stack: p.stack.filter((r) => !(r.name === 'windowPlant' && ids.includes(r.id))),
          toast: toastOf('这株植物已结束窗台展示', 'This plant is no longer shown on your windowsill'),
        })),

      /* ——— gifting: ownership moves only after the recipient accepts ——— */
      createGiftInvite: (plantId: string, recipient: string, giftPlace = false) =>
        patch((p) => {
          const plant = p.plants.find((x) => x.id === plantId)
          if (!plant || plant.giftPending) return { sheet: null }
          const now = nowOf(p)
          const stage = visualStageOf(plant, now)
          const posture = postureOf(plant, p.health)
          const share: Share = {
            id: `g-${plantId}-${now}`,
            createdAt: now,
            expiresAt: now + 7 * DAY,
            note: '',
            signature: p.signature,
            gift: true,
            status: 'pending',
            stage,
            posture,
            label: recipient.trim() || '一位重要的人',
            giftPlace,
          }
          return {
            plants: p.plants.map((x) => x.id === plantId ? { ...x, giftPending: { shareId: share.id, sentAt: now, stage, posture }, shares: [...x.shares, share] } : x),
            purchases: giftPlace ? [...p.purchases, { id: `gift-place-${share.id}`, at: now, for: 'gift' as const, giftInviteId: share.id, status: 'pending' as const }] : p.purchases,
            sheet: null,
            stack: [...p.stack, { name: 'delivery', plant: plantId, share: share.id }],
            toast: toastOf('赠花邀请已生成 · 有效期 7 天', 'Gift invitation created · valid for 7 days'),
          }
        }),
      expireGiftInvites: () =>
        patch((p) => {
          const now = nowOf(p)
          const expired = p.plants.flatMap((x) => x.giftPending && x.shares.some((sh) => sh.id === x.giftPending?.shareId && (sh.expiresAt ?? sh.createdAt + 7 * DAY) <= now) ? [x.giftPending.shareId] : [])
          if (!expired.length) return {}
          return {
            plants: p.plants.map((x) => x.giftPending && expired.includes(x.giftPending.shareId)
              ? { ...x, sownAt: x.sownAt + Math.max(0, now - x.giftPending.sentAt), giftPending: undefined, shares: x.shares.filter((sh) => !expired.includes(sh.id)) }
              : x),
            stack: p.stack.filter((r) => !(r.name === 'delivery' && expired.includes(r.share))),
            purchases: p.purchases.map((purchase) => purchase.giftInviteId && expired.includes(purchase.giftInviteId) && purchase.status === 'pending' ? { ...purchase, status: 'refunded' as const } : purchase),
            toast: toastOf('赠花邀请已过期 · 植物恢复正常生长', 'Gift invitation expired · the plant has resumed growing'),
          }
        }),
      updateShare: (plantId: string, shareId: string, d: Partial<Share>) =>
        patch((p) => ({ plants: p.plants.map((x) => (x.id === plantId ? { ...x, shares: x.shares.map((sh) => (sh.id === shareId ? { ...sh, ...d } : sh)) } : x)) })),
      closeShare: (plantId: string, shareId: string) =>
        patch((p) => {
          const now = nowOf(p)
          return {
            plants: p.plants.map((x) => x.id === plantId ? {
              ...x,
              sownAt: x.giftPending?.shareId === shareId ? x.sownAt + Math.max(0, now - x.giftPending.sentAt) : x.sownAt,
              shares: x.shares.filter((sh) => sh.id !== shareId),
              giftPending: x.giftPending?.shareId === shareId ? undefined : x.giftPending,
            } : x),
            sheet: null,
            stack: p.stack.filter((r) => !(r.name === 'delivery' && r.plant === plantId && r.share === shareId)),
            purchases: p.purchases.map((purchase) => purchase.giftInviteId === shareId && purchase.status === 'pending' ? { ...purchase, status: 'refunded' as const } : purchase),
            toast: toastOf('已撤回赠花邀请 · 植物继续留在你的花园', 'Gift invitation withdrawn · the plant stays in your garden'),
          }
        }),

      /* ——— receiving ——— */
      setGiftShareEnabled: (plantId: string, enabled: boolean) =>
        patch((p) => ({
          plants: p.plants.map((x) => x.id === plantId && x.giftOrigin ? { ...x, giftOrigin: { ...x.giftOrigin, shareEnabled: enabled } } : x),
          sheet: null,
          toast: enabled ? toastOf('已允许赠送者在窗台观看', 'The giver can now view this plant') : toastOf('已关闭窗台分享', 'Windowsill sharing is off'),
        })),
      acceptIncoming: () =>
        patch((p) => {
          const inv = p.incoming
          if (!inv) return { sheet: null }
          const now = nowOf(p)
          if (now >= inv.arrivedAt + PORCH) return { incoming: null, sheet: null, toast: toastOf('赠花邀请已过期', 'Gift invitation expired') }
          if (!hasRoom(p) && !inv.giftPlace) return { sheet: { kind: 'capacity', reason: 'porch' } }
          const plant = plantFromGift(inv, now)
          return {
            incoming: null,
            received: p.received + (inv.giftPlace ? 1 : 0),
            plants: [plant, ...p.plants],
            gardenIndex: 0,
            tab: 'garden',
            stack: [],
            sheet: { kind: 'giftConsent', plantId: plant.id },
            toast: toastOf('这株花已进入你的花园', 'The plant is now in your garden'),
          }
        }),
      declineIncoming: () => patch({ incoming: null, sheet: null, toast: toastOf('已拒绝这份赠花邀请', 'Gift invitation declined') }),
      expireIncoming: () => patch({ incoming: null, sheet: null, toast: toastOf('赠花邀请已过期', 'Gift invitation expired') }),
      /** Keep the gift invitation for later; it remains available for seven days and uses no planting place. */
      porchIncoming: () =>
        patch((p) => {
          if (!p.incoming) return { sheet: null }
          if (nowOf(p) >= p.incoming.arrivedAt + PORCH) return { incoming: null, sheet: null, toast: toastOf('赠花邀请已过期', 'Gift invitation expired') }
          return {
            porch: [{ ...p.incoming }, ...p.porch],
            incoming: null,
            sheet: null,
            tab: 'window',
            stack: [{ name: 'porch' }],
            toast: toastOf('已放入收到的赠花', 'Saved to gift invitations'),
          }
        }),
      removeView: (id: string) =>
        patch((p) => ({
          window: p.window.filter((w) => w.id !== id),
          windowIndex: 0,
          sheet: null,
          stack: p.stack.filter((r) => !(r.name === 'windowPlant' && r.id === id)),
          toast: toastOf('已从窗台移除', 'Removed from your windowsill'),
        })),

      /* ——— porch ——— */
      welcome: (inviteId: string) =>
        patch((p) => {
          const inv = p.porch.find((i) => i.id === inviteId)
          if (!inv) return {}
          const now = nowOf(p)
          if (now >= inv.arrivedAt + PORCH) return { porch: p.porch.filter((i) => i.id !== inviteId), sheet: null, toast: toastOf('赠花邀请已过期', 'Gift invitation expired') }
          if (!hasRoom(p) && !inv.giftPlace) return { sheet: { kind: 'capacity', reason: 'porch', invite: inviteId } }
          const plant = plantFromGift(inv, now)
          return {
            porch: p.porch.filter((i) => i.id !== inviteId),
            received: p.received + (inv.giftPlace ? 1 : 0),
            plants: [plant, ...p.plants],
            gardenIndex: 0,
            tab: 'garden',
            stack: [],
            sheet: { kind: 'giftConsent', plantId: plant.id },
            toast: toastOf('这株花已进入你的花园', 'The plant is now in your garden'),
          }
        }),
      dismissInvite: (id: string) => patch((p) => ({ porch: p.porch.filter((i) => i.id !== id), toast: toastOf('已移除过期邀请', 'Expired invitation removed') })),
      declineInvite: (id: string) => patch((p) => ({ porch: p.porch.filter((i) => i.id !== id), toast: toastOf('已拒绝这份赠花邀请', 'Gift invitation declined') })),

      /* ——— demo: the other side of the window ——— */
      demoInvite: (kind: 'room' | 'full' | 'gift') =>
        patch((p) => {
          const now = nowOf(p)
          const inv: Invite = {
            id: `i-${now}`,
            owner: kind === 'gift' ? { name: { zh: '阿栀', en: 'Zhi' }, place: { zh: '苏州', en: 'Suzhou' } } : { name: { zh: '南乔', en: 'Nan Qiao' }, place: { zh: '厦门', en: 'Xiamen' } },
            species: 'sunflower',
            mode: kind === 'gift' ? 'natural' : 'natural',
            sownAt: now - (kind === 'gift' ? 40 : 14) * DAY,
            posture: 'flourishing',
            note: { zh: '这株花由我亲手养护，想送给你。', en: 'I have cared for this plant and would love to give it to you.' },
            arrivedAt: now,
            gift: true,
            giftPlace: kind === 'gift',
          }
          // Fill the recipient's actual Garden places for the full-capacity test.
          const extra = kind === 'full' ? Math.max(0, capacityOf(p) - usedOf(p)) : 0
          const fillers: OwnedPlant[] = Array.from({ length: extra }, (_, i) => ({
            id: `p-fill-${now}-${i}`,
            species: 'sunflower',
            mode: 'natural',
            sownAt: now - (20 + i * 9) * DAY,
            posture: 'poised',
            shares: [],
            rootedSeen: true,
          }))
          return { plants: [...p.plants, ...fillers], incoming: inv, sheet: { kind: 'receive' }, stack: [], tab: 'window' }
        }),
      demoClaim: () =>
        patch((p) => {
          const now = nowOf(p)
          const plant = p.plants.find((x) => x.giftPending && x.shares.some((sh) => sh.id === x.giftPending?.shareId && sh.status === 'pending'))
          if (!plant?.giftPending) return { toast: toastOf('没有待接受的赠花邀请', 'No gift invitation is waiting') }
          const pending = plant.shares.find((sh) => sh.id === plant.giftPending?.shareId)
          if (!pending) return { toast: toastOf('赠花邀请已失效', 'This gift invitation is no longer available') }
          if ((pending.expiresAt ?? pending.createdAt + 7 * DAY) <= now) {
            return {
              plants: p.plants.map((x) => x.id === plant.id ? {
                ...x,
                sownAt: x.sownAt + Math.max(0, now - (x.giftPending?.sentAt ?? now)),
                giftPending: undefined,
                shares: x.shares.filter((sh) => sh.id !== pending.id),
              } : x),
              stack: p.stack.filter((r) => !(r.name === 'delivery' && r.plant === plant.id)),
              purchases: p.purchases.map((purchase) => purchase.giftInviteId === pending.id && purchase.status === 'pending' ? { ...purchase, status: 'refunded' as const } : purchase),
              toast: toastOf('赠花邀请已过期 · 植物已恢复正常生长', 'Gift invitation expired · the plant has resumed growing'),
            }
          }
          const record: GiftRecord = {
            id: `gift-${pending.id}`,
            species: plant.species,
            mode: plant.mode,
            sownAt: plant.sownAt,
            stage: plant.giftPending.stage,
            posture: plant.giftPending.posture,
            giftedAt: now,
            recipient: pending.label || '一位重要的人',
            giftPlace: pending.giftPlace,
          }
          return {
            plants: p.plants.filter((x) => x.id !== plant.id),
            giftRecords: [record, ...p.giftRecords],
            purchases: p.purchases.map((purchase) => purchase.giftInviteId === pending.id && purchase.status === 'pending' ? { ...purchase, status: 'redeemed' as const } : purchase),
            gardenIndex: 0,
            stack: [],
            tab: 'garden',
            sheet: null,
            toast: toastOf('这株花已交给对方 · 赠出记录已保存', 'The plant has been handed over · gift record saved'),
          }
        }),
      demoRevoke: () =>
        patch((p) => {
          const w = p.window.find((x) => !x.revokedAt)
          if (!w) return {}
          return { window: p.window.map((x) => (x.id === w.id ? { ...x, revokedAt: nowOf(p) } : x)), tab: 'window', stack: [], windowIndex: p.window.indexOf(w) }
        }),

      /* ——— places ——— */
      buy: (target?: { invite?: string; acceptIncoming?: boolean }) =>
        patch((p) => {
          const now = nowOf(p)
          const inv = target?.acceptIncoming
            ? p.incoming
            : target?.invite
              ? p.porch.find((item) => item.id === target.invite)
              : undefined
          if (target && (!inv || now >= inv.arrivedAt + PORCH)) {
            return {
              incoming: target.acceptIncoming ? null : p.incoming,
              porch: target.invite ? p.porch.filter((item) => item.id !== target.invite) : p.porch,
              sheet: null,
              toast: toastOf('赠花邀请已过期或失效，未购买种植位', 'Gift invitation expired or unavailable. No place was purchased.'),
            }
          }
          const purchases = [...p.purchases, { id: `b-${now}`, at: now, for: 'me' as const }]
          if (!inv) return { purchases }
          const plant = plantFromGift(inv, now)
          return {
            purchases,
            incoming: target?.acceptIncoming ? null : p.incoming,
            porch: target?.invite ? p.porch.filter((item) => item.id !== target.invite) : p.porch,
            plants: [plant, ...p.plants],
            gardenIndex: 0,
            tab: 'garden',
            stack: [],
            sheet: { kind: 'giftConsent', plantId: plant.id },
            toast: toastOf('种植位已添置 · 赠花已收入花园', 'A place has been added · the gift is now in your garden'),
          }
        }),

      /* ——— other ——— */
      updatePlant: (id: string, d: Partial<OwnedPlant>) => patch((p) => ({ plants: p.plants.map((x) => (x.id === id ? { ...x, ...d } : x)) })),
      setHealthType: (k: keyof State['health']['types'], v: boolean) => patch((p) => ({ health: { ...p.health, types: { ...p.health.types, [k]: v } } })),
      connectHealth: () => patch((p) => ({ health: { ...p.health, connected: true, since: nowOf(p) }, sheet: null })),
      revokeHealth: () =>
        patch((p) => ({ health: { ...p.health, connected: false, since: null }, sheet: null, toast: toastOf('连接已撤销，植物循自己的节律生长', 'Disconnected. Your plants keep their own rhythm.') })),

      /* ——— demo clock ——— */
      advance: (ms: number) => patch((p) => ({ offset: p.offset + ms })),
      /** move one of my plants to the instant it completes */
      completeNow: (id: string) => patch((p) => ({ plants: p.plants.map((x) => (x.id === id && !x.giftPending ? { ...x, sownAt: nowOf(p) - lifespan(x) } : x)) })),
    }
  }, [])
  return { s, a: actions }
}

type Store = ReturnType<typeof useStoreValue> & { lang: Lang; setLang: (l: Lang) => void }
const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ scenario, children, lang, setLang }: { scenario: Scenario; children: ReactNode; lang: Lang; setLang: (l: Lang) => void }) {
  const store = useStoreValue(scenario)
  return <StoreContext.Provider value={{ ...store, lang, setLang }}>{children}</StoreContext.Provider>
}

/**
 * The posture shown for one of my plants. Without an authorised link the
 * plant stays in its everyday posture (舒展 · Poised). Health only ever touches posture.
 */
export function postureOf(plant: { posture: PostureId; giftPending?: { posture: PostureId }; giftOrigin?: GiftOrigin }, health: State['health']): PostureId {
  if (plant.giftPending) return plant.giftPending.posture
  // A gifted plant must keep its inherited posture until the recipient's own rhythm takes over.
  if (plant.giftOrigin) return plant.posture
  return health.connected ? plant.posture : 'poised'
}

export function useStore() {
  const v = useContext(StoreContext)
  if (!v) throw new Error('StoreProvider missing')
  return v
}

export const useNow = () => nowOf(useStore().s)
