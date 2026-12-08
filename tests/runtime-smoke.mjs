import assert from 'node:assert/strict'

const base = process.env.PETALYA_BASE_URL ?? 'http://127.0.0.1:3000'
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function get(path) {
  let lastError
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(new URL(path, base))
      return response
    } catch (error) {
      lastError = error
      await pause(750)
    }
  }
  throw lastError ?? new Error(`Server did not become ready: ${base}`)
}

const home = await get('/')
assert.equal(home.status, 200, 'home page should render')
const html = await home.text()
assert.match(html, /Petalya/, 'home page should contain the Petalya experience')
assert.match(html, /<title>Petalya/, 'document title should be present')

const assets = [
  'cosmos-cutout.webp',
  'cosmos-ink.webp',
  'f8f28.png',
  'ginkgo-cutout.webp',
  'ginkgo-ink.webp',
  'rose-cutout.webp',
  'rose-ink.webp',
  'sunflower-01-germination.png',
  'sunflower-01-germination.webp',
  'sunflower-02-emergence.png',
  'sunflower-02-emergence.webp',
  'sunflower-03-leaves.png',
  'sunflower-03-leaves.webp',
  'sunflower-04-stem.png',
  'sunflower-04-stem.webp',
  'sunflower-05-bud.png',
  'sunflower-05-bud.webp',
  'sunflower-06-blooming.png',
  'sunflower-07-seed.png',
  'sunflower-07-seed.webp',
  'sunflower-08-maturation.png',
  'sunflower-08-maturation.webp',
  'sunflower-cutout.webp',
  'wall-light.jpg',
]

function assertImage(bytes, name) {
  const b = Buffer.from(bytes)
  assert.ok(b.length > 1000, `${name} should be a real image, not an empty file or LFS pointer`)
  if (name.endsWith('.png')) {
    assert.deepEqual([...b.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${name} should have a PNG signature`)
  } else if (name.endsWith('.webp')) {
    assert.equal(b.toString('ascii', 0, 4), 'RIFF', `${name} should have a RIFF header`)
    assert.equal(b.toString('ascii', 8, 12), 'WEBP', `${name} should have a WebP signature`)
  } else if (name.endsWith('.jpg')) {
    assert.deepEqual([...b.subarray(0, 3)], [255, 216, 255], `${name} should have a JPEG signature`)
  }
}

for (const name of assets) {
  const response = await get(`/api/petalya-assets/${encodeURIComponent(name)}`)
  assert.equal(response.status, 200, `Figma asset should be served: ${name}`)
  assertImage(await response.arrayBuffer(), name)
}

for (const posture of ['flourishing', 'poised', 'resting']) {
  const name = `sunflower-06-${posture}.png`
  const response = await get(`/art/sunflower/living-states/${name}`)
  assert.equal(response.status, 200, `posture artwork should be served: ${name}`)
  assertImage(await response.arrayBuffer(), name)
}

console.log(`Petalya runtime smoke passed: home page, ${assets.length} Figma assets, and 3 sunflower posture artworks.`)
