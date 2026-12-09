import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const root = new URL('../recovery/figma-make-export-2026-12-07/src/petalya/', import.meta.url)

test('a gifted planting place belongs to the recipient, not the giver', async () => {
  const source = await readFile(new URL('store.tsx', root), 'utf8')
  assert.match(source, /giftPlace\?: boolean/)
  assert.match(source, /capacityOf = \(s: State\) => FREE_SLOTS \+ s\.purchases\.filter\(\(p\) => p\.for === 'me'\)\.length \+ s\.received/)
  assert.match(source, /for: 'gift' as const, giftInviteId: share\.id, status: 'pending'/)
  assert.match(source, /received: p\.received \+ \(inv\.giftPlace \? 1 : 0\)/)
  assert.match(source, /purchase\.status === 'pending' \? \{ \.\.\.purchase, status: 'refunded' as const \}/)
  assert.match(source, /purchase\.status === 'pending' \? \{ \.\.\.purchase, status: 'redeemed' as const \}/)
})

test('a full recipient can buy a place and accept the same invitation without reopening it', async () => {
  const store = await readFile(new URL('store.tsx', root), 'utf8')
  const shell = await readFile(new URL('Shell.tsx', root), 'utf8')
  assert.match(shell, /kind: 'buySelf', acceptIncoming: true/)
  assert.match(shell, /kind: 'buySelf', invite: sheet\.invite, acceptIncoming: !sheet\.invite && !!s\.incoming/)
  assert.match(shell, /a\.buy\(invite \|\| acceptIncoming \? \{ invite, acceptIncoming \} : undefined\)/)
  assert.match(store, /buy: \(target\?: \{ invite\?: string; acceptIncoming\?: boolean \}\)/)
  assert.match(store, /sheet: \{ kind: 'giftConsent', plantId: plant\.id \}/)
})

test('gift-place upsell keeps Petalya typography and offers a free alternative', async () => {
  const share = await readFile(new URL('screens/Share.tsx', root), 'utf8')
  const shell = await readFile(new URL('Shell.tsx', root), 'utf8')
  const porch = await readFile(new URL('screens/Porch.tsx', root), 'utf8')
  assert.match(share, /同时为对方添一个种植位/)
  assert.match(share, /对方接受赠花后，这个种植位永久归对方所有。/)
  assert.match(share, /font-latin text-\[17px\] font-light text-ink/)
  assert.match(shell, /前往花园整理种植位/)
  assert.match(porch, /赠花所得 · 永久/)
})
