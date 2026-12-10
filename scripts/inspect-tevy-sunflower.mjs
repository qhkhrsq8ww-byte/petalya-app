import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve('artifacts/asset-audit/tevy-sunflower-v1')
const modelUrl = 'https://tevy.dev/models/sunflower/v1/lod0.glb'
const metadataUrl = 'https://tevy.dev/models/sunflower.json'
const sourcePage = 'https://tevy.dev/models/sunflower'

await mkdir(root, { recursive: true })
const runtimeRoot = path.resolve('public/botanical')
await mkdir(path.join(runtimeRoot, 'sunflower'), { recursive: true })
await mkdir(path.join(runtimeRoot, 'basis'), { recursive: true })
const response = await fetch(modelUrl, { redirect: 'follow' })
if (!response.ok) throw new Error(`Tevy GLB download failed: HTTP ${response.status}`)
const bytes = Buffer.from(await response.arrayBuffer())
if (bytes.length < 20 || bytes.toString('ascii', 0, 4) !== 'glTF') {
  throw new Error('Downloaded file is not a GLB 2.0 binary')
}
const version = bytes.readUInt32LE(4)
const declaredLength = bytes.readUInt32LE(8)
if (version !== 2 || declaredLength !== bytes.length) {
  throw new Error(`Invalid GLB header: version=${version}, declared=${declaredLength}, actual=${bytes.length}`)
}
let offset = 12
let gltfJson
while (offset + 8 <= bytes.length) {
  const chunkLength = bytes.readUInt32LE(offset)
  const chunkType = bytes.readUInt32LE(offset + 4)
  offset += 8
  const chunk = bytes.subarray(offset, offset + chunkLength)
  if (chunkType === 0x4e4f534a) gltfJson = JSON.parse(chunk.toString('utf8').replace(/\\u0000+$/g, '').trim())
  offset += chunkLength
}
if (!gltfJson) throw new Error('GLB has no JSON chunk')
const sha256 = createHash('sha256').update(bytes).digest('hex')
const metadataResponse = await fetch(metadataUrl)
let sourceMetadata = null
if (metadataResponse.ok) {
  try { sourceMetadata = await metadataResponse.json() } catch {}
}
const meshes = (gltfJson.meshes ?? []).map((mesh, index) => ({
  index, name: mesh.name ?? `mesh-${index}`,
  primitives: (mesh.primitives ?? []).length,
  modes: [...new Set((mesh.primitives ?? []).map(p => p.mode ?? 4))],
  attributes: [...new Set((mesh.primitives ?? []).flatMap(p => Object.keys(p.attributes ?? {})))],
}))
const report = {
  assetId: 'SUN-001', name: 'Tevy Sunflower v1 LOD0',
  sourcePage, downloadUrl: modelUrl, metadataUrl,
  license: 'CC0-1.0', licenseEvidence: sourcePage,
  retrievedAt: new Date().toISOString(),
  originalFilename: 'lod0.glb', bytes: bytes.length,
  sha256, glbVersion: version,
  extensionsUsed: gltfJson.extensionsUsed ?? [],
  extensionsRequired: gltfJson.extensionsRequired ?? [],
  scenes: gltfJson.scenes?.length ?? 0,
  nodes: (gltfJson.nodes ?? []).map((node, index) => ({ index, name: node.name ?? `node-${index}`, mesh: node.mesh ?? null, children: node.children ?? [] })),
  meshes,
  materials: (gltfJson.materials ?? []).map((material, index) => ({ index, name: material.name ?? `material-${index}`, alphaMode: material.alphaMode ?? 'OPAQUE', doubleSided: material.doubleSided ?? false, extensions: Object.keys(material.extensions ?? {}) })),
  images: (gltfJson.images ?? []).map((image, index) => ({ index, name: image.name ?? null, mimeType: image.mimeType ?? null, bufferView: image.bufferView ?? null, uri: image.uri ?? null })),
  accessors: (gltfJson.accessors ?? []).length,
  sourceMetadata,
}
await writeFile(path.join(root, 'sunflower-v1-lod0.glb'), bytes)
await writeFile(path.join(runtimeRoot, 'sunflower/tevy-sunflower-v1-lod0.glb'), bytes)
for (const filename of ['basis_transcoder.js', 'basis_transcoder.wasm']) {
  const decoderUrl = `https://cdn.jsdelivr.net/npm/three@0.185.1/examples/jsm/libs/basis/${filename}`
  const decoderResponse = await fetch(decoderUrl)
  if (!decoderResponse.ok) throw new Error(`Basis transcoder download failed: ${filename} HTTP ${decoderResponse.status}`)
  await writeFile(path.join(runtimeRoot, 'basis', filename), Buffer.from(await decoderResponse.arrayBuffer()))
}
await writeFile(path.join(root, 'inspection.json'), JSON.stringify(report, null, 2) + '\n')
await writeFile(path.join(root, 'LICENSE-AND-SOURCE.txt'), [
  'Asset: Tevy Sunflower v1 LOD0',
  'Source page: ' + sourcePage,
  'Download: ' + modelUrl,
  'License declared by source: CC0 1.0',
  'License: https://creativecommons.org/publicdomain/zero/1.0/',
  'This is an unmodified source download for internal Growth Lab benchmarking.',
  'SHA-256: ' + sha256,
].join('\n') + '\n')
console.log(JSON.stringify({ bytes: bytes.length, sha256, extensionsRequired: report.extensionsRequired, nodes: report.nodes, meshes: report.meshes, materials: report.materials, images: report.images }, null, 2))
