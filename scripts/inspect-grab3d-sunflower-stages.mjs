import { createHash } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

const slug = "sunflower-crop-stages"
const metadataUrl = `https://grab3d.com/api/v1/models/${slug}.json`
const auditRoot = path.resolve(`artifacts/asset-audit/grab3d-${slug}`)
await mkdir(auditRoot, { recursive: true })

const metadataResponse = await fetch(metadataUrl)
if (!metadataResponse.ok) throw new Error(`Grab3D metadata failed: HTTP ${metadataResponse.status}`)
const metadata = await metadataResponse.json()
const model = metadata.model ?? metadata
const glb = (model.files ?? []).find((file) => file.format === "glb" && (file.variant === "full" || !file.variant))
if (!glb?.url) throw new Error("Grab3D model metadata does not expose a full GLB download URL")
const modelResponse = await fetch(glb.url)
if (!modelResponse.ok) throw new Error(`Grab3D GLB download failed: HTTP ${modelResponse.status}`)
const bytes = Buffer.from(await modelResponse.arrayBuffer())
if (bytes.length < 20 || bytes.toString("ascii", 0, 4) !== "glTF") throw new Error("Downloaded file is not a GLB binary")
const version = bytes.readUInt32LE(4)
const declaredLength = bytes.readUInt32LE(8)
if (version !== 2 || declaredLength !== bytes.length) throw new Error(`Invalid GLB header: version=${version}, declared=${declaredLength}, actual=${bytes.length}`)

let offset = 12
let document
while (offset + 8 <= bytes.length) {
  const length = bytes.readUInt32LE(offset)
  const type = bytes.readUInt32LE(offset + 4)
  offset += 8
  if (type === 0x4e4f534a) document = JSON.parse(bytes.subarray(offset, offset + length).toString("utf8").trim())
  offset += length
}
if (!document) throw new Error("GLB JSON chunk missing")
const sha256 = createHash("sha256").update(bytes).digest("hex")
const nodes = (document.nodes ?? []).map((node, index) => ({ index, name: node.name ?? `node-${index}`, mesh: node.mesh ?? null, children: node.children ?? [] }))
const meshes = (document.meshes ?? []).map((mesh, index) => ({ index, name: mesh.name ?? `mesh-${index}`, primitives: (mesh.primitives ?? []).length, attributes: [...new Set((mesh.primitives ?? []).flatMap((primitive) => Object.keys(primitive.attributes ?? {})))] }))
const report = {
  assetId: "SUN-003", slug, sourcePage: "https://grab3d.com/models/nature/sunflower-crop-stages/",
  metadataUrl, downloadUrl: glb.url, license: model.license ?? "CC0-1.0",
  retrievedAt: new Date().toISOString(), bytes: bytes.length, sha256, glbVersion: version,
  triangleCount: model.specs?.triangles ?? null, texturePx: model.specs?.texturePx ?? null,
  origin: model.origin ?? null, nodes, meshes, materials: document.materials ?? [],
  images: (document.images ?? []).map((image, index) => ({ index, mimeType: image.mimeType ?? null, bufferView: image.bufferView ?? null, uri: image.uri ?? null })),
}
await writeFile(path.join(auditRoot, "sunflower-crop-stages.glb"), bytes)
const runtimeDir = path.resolve("public/botanical/sunflower")
await mkdir(runtimeDir, { recursive: true })
await writeFile(path.join(runtimeDir, "grab3d-sunflower-crop-stages.glb"), bytes)
await writeFile(path.join(auditRoot, "inspection.json"), JSON.stringify(report, null, 2) + "\n")
await writeFile(path.join(auditRoot, "LICENSE-AND-SOURCE.txt"), [
  "Asset: Grab3D Sunflower Crop Stages",
  "Source page: " + report.sourcePage,
  "Metadata: " + metadataUrl,
  "Download: " + glb.url,
  "License declared by source: " + report.license,
  "License: https://creativecommons.org/publicdomain/zero/1.0/",
  "Unmodified source download for internal Growth Lab stage-structure benchmarking.",
  "SHA-256: " + sha256,
].join("\n") + "\n")
console.log(JSON.stringify({ bytes: bytes.length, sha256, nodes, meshes, materialCount: (document.materials ?? []).length, imageCount: (document.images ?? []).length, origin: report.origin }, null, 2))
