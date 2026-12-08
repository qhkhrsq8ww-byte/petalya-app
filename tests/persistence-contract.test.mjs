import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const source = await readFile(new URL('../recovery/figma-make-export-2026-12-07/src/petalya/store.tsx', import.meta.url), 'utf8')

test('demo state has a versioned browser-local storage key', () => {
  assert.match(source, /const STORAGE_KEY = 'petalya\.demo\.state\.v1'/)
  assert.match(source, /JSON\.stringify\(\{ version: 1, state: durable \}\)/)
})

test('restoration validates the saved version and durable collections', () => {
  assert.match(source, /saved\.version === 1/)
  for (const field of ['plants', 'window', 'porch', 'archives', 'purchases']) {
    assert.match(source, new RegExp('Array\\.isArray\\(value\\.' + field + '\\)'))
  }
})

test('transient overlays and review clock are not persisted', () => {
  assert.match(source, /stack: _stack, sheet: _sheet, moment: _moment, toast: _toast, tick: _tick, offset: _offset/)
  assert.match(source, /stack: \[\],\s*sheet: null,\s*moment: null,\s*toast: null/)
})

test('persistence waits until browser state hydration has completed', () => {
  assert.match(source, /const \[hydrated, setHydrated\] = useState\(false\)/)
  assert.match(source, /if \(!hydrated\) return/)
})
