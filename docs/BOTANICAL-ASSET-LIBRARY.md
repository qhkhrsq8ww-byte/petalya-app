# Botanical Asset Library — Prototype Inventory

**用途：** Petalya Growth Lab 引擎验证。  
**阶段：** 素材候选清单；尚未完成文件下载、Blender 检查和 R3F 导入验收。  
**原则：** 优先 CC0，逐项留存来源、许可、版本和 SHA-256。不要把“免费”理解为免审查。

## 1. 向日葵模型候选

| ID | 资产 | 格式/规格（来源页面声明） | 许可（来源页面声明） | 用途 | 判断 |
|---|---|---|---|---|---|
| SUN-001 | [Tevy Sunflower v1](https://tevy.dev/models/sunflower) | GLB LOD0 1,880 tris / 1.1 MB；另有 LOD1/2；页面称包含风摆数据 | CC0 1.0 | 首选静态整株基准、风场 shader、尺度和灯光测试 | 优先下载。固定版本 URL：`https://tevy.dev/models/sunflower/v1/lod0.glb`。需检查网格层级和风数据实际格式。 |
| SUN-002 | [Grab3D Sunflower](https://grab3d.com/models/nature/sunflower/) | GLB 1.6 MB、8,532 tris、2K 纹理；页面提供 BLEND/FBX 等 | CC0 1.0 | 第二套外观和材质对照 | 页面标注 stylized；适合测试管线，不作为最终美术目标。 |
| SUN-003 | [Grab3D Sunflower Crop Stages](https://grab3d.com/models/nature/sunflower-crop-stages/) | GLB 1.3 MB、18,439 tris、1K 纹理；四个生长阶段分别为独立对象 | CC0 1.0 | 生长阶段轮廓参考、对象拆分和阶段切换测试 | 很适合引擎 PoC；注意四阶段模型不等于真正连续生长 rig。 |
| SUN-004 | [Nature Flower Kit](https://3d.freegameui.net/en/models/nature-flower-kit) | GLB 3.0 MB、2,606 tris、22 meshes、3 张纹理 | CC0 1.0 | 检查花朵/植株 mesh 是否可拆用 | 需要导入 Blender 检查对象命名和向日葵部件分离情况。 |

## 2. 环境、材质与植物细节

| ID | 来源 | 许可 | 先找什么 | 用途 |
|---|---|---|---|---|
| ENV-001 | [Poly Haven](https://polyhaven.com/) | 站点资产声明为 CC0 | 柔和阴天 HDRI、暖色日落 HDRI | IBL、逆光和色彩基准 |
| MAT-001 | [ambientCG](https://ambientcg.com/) | 下载资产声明为 CC0 1.0 | Soil、Terracotta、Ground、Bark 类 PBR | 土壤、花盆、地面材质 |

许可依据：Poly Haven [License](https://polyhaven.com/license)；ambientCG [License](https://docs.ambientcg.com/license/)。许可仅适用于其授权的资产文件，不自动覆盖网页品牌、Logo 或其他第三方内容。

## 3. 推荐首批素材组合

按引擎验证价值排序：

1. SUN-001：整株轻量 GLB + 风场数据。
2. SUN-003：四个阶段模型，验证时间轴与多阶段展示。
3. SUN-002：另一种模型结构和材质作为对照。
4. ENV-001：一张柔和 daylight HDRI、一张 golden-hour HDRI。
5. MAT-001：一套 soil、一套 terracotta PBR。

不要一次性下载整个素材站。首轮控制在 3 个向日葵模型、2 张 HDRI、2 套材质。

## 4. 仓库目录

```
assets-src/
  botanical/
    sunflower/
      SUN-001-tevy-sunflower-v1/
        original/
        source.json
        LICENSE.txt
        inspection.md
      SUN-002-grab3d-sunflower/
      SUN-003-grab3d-crop-stages/
      SUN-004-nature-flower-kit/
    environment/
      hdri/
    materials/
      soil/
      terracotta/

public/
  botanical/
    sunflower/
      models/
      textures/
    environment/
      hdri/
    materials/
```

- `assets-src` 保存原始下载和溯源资料；大型源文件可放在本地或 Git LFS。
- `public/botanical` 只放优化后的运行时文件。
- 不要把整个原始 BLEND 工程和重复贴图塞进 Git 普通对象库。
- 没有检查过的模型不要放进正式运行时目录。

## 5. 每个素材必须记录

每个资产目录都应有 `source.json`：

```json
{
  "assetId": "SUN-001",
  "name": "Sunflower v1",
  "sourcePage": "https://tevy.dev/models/sunflower",
  "downloadUrl": "https://tevy.dev/models/sunflower/v1/lod0.glb",
  "creator": "verify on source page",
  "license": "CC0-1.0",
  "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
  "retrievedAt": "YYYY-MM-DD",
  "originalFilename": "sunflower.glb",
  "format": "glb",
  "sha256": "fill after download",
  "modified": false,
  "usage": "Growth Lab prototype",
  "notes": []
}
```

不得猜填 creator、SHA-256、下载日期或素材实际包含的动画/风场属性。

## 6. 导入检查清单

- [ ] 原文件可在 Blender 打开，贴图无丢失。
- [ ] GLB 可通过 Three.js GLTFLoader 加载。
- [ ] 轴向、单位、原点、pivot 正确。
- [ ] 记录对象层级、mesh 数、材质数、draw calls、tris。
- [ ] 检查叶片 alpha、背面法线、厚度和透光。
- [ ] 检查是否能独立访问茎、叶、花苞、花盘、花瓣。
- [ ] 检查所谓风场数据究竟是顶点色、权重、属性还是文档约定。
- [ ] 保存资产页与许可证证据。
- [ ] 记录 SHA-256 和任何修改。
- [ ] 标记为 benchmark / reusable parts / reject。

## 7. 对引擎验证的边界

这些整株模型主要用于验证 GLB 加载、镜头、灯光、阴影、材质、风和性能。即使有四个生长阶段，也不能据此宣称已经验证器官级生长。

Growth Engine 的最终验证仍需要可控的茎、叶、花苞、花瓣参数。若下载模型是单一合并 mesh，只作为静态视觉基准；不要把它强行当成可生长资产。

## 8. 外部来源

- [Tevy Sunflower](https://tevy.dev/models/sunflower)
- [Grab3D Sunflower](https://grab3d.com/models/nature/sunflower/)
- [Grab3D Sunflower Crop Stages](https://grab3d.com/models/nature/sunflower-crop-stages/)
- [Nature Flower Kit](https://3d.freegameui.net/en/models/nature-flower-kit)
- [Poly Haven License](https://polyhaven.com/license)
- [ambientCG License](https://docs.ambientcg.com/license/)


---

## 9. Expert shortlist review (2026-12-10)

This section adds procedural generators and stage-based crop packs to the initial inventory. Treat all candidates as **prototype tools**, not approved production dependencies. Feature and license claims below are based on currently accessible project pages; inspect the exact downloaded artifact before adding it to the repository.

### 9.1 Highest-priority candidates

| ID | Candidate | What is currently supported by source | License / caveat | Petalya test |
|---|---|---|---|---|
| GEN-001 | [FABOTANIC](https://modelingtechnote.com/2026/10/01/fabotanic-plant-generator/) | A 2026-09-28 launch article reports 41 plant types, numeric/seed controls, GLB, transparent PNG and Three.js ZIP export | The accessible evidence is a third-party launch report, not the tool's own terms. Confirm official license, export contents, repeatability and sunflower species before relying on commercial-use claims. | First test for seed → plant variant workflow. Generate five variants and compare repeated exports with the same seed. |
| GEN-002 | [@nbot/flowers](https://www.npmjs.com/package/@nbot/flowers) | npm lists v1.2.0, MIT, deterministic botanical flowers, SVG and Three.js rendering; tags include sunflower, daisy and passionflower | Verify package README, exact API, supported sunflower preset, and reproducibility in our runtime before adopting. MIT covers package code; separately inspect any bundled assets/data. | Very high value for testing deterministic seed/genome → flower morphology. Run as a spike before writing our own flower generator. |
| GEN-003 | [SeedThree](https://github.com/SkyeShark/SeedThree) | README documents WebGPU-first Three.js generator, ten tree/desert species, seed reseeding, LOD, wind, translucency and GLB export | MIT; explicitly v0.1.0-alpha. WebGPU-capable Chrome/Edge intended; WebGL2 fallback exists. Current species list does not include sunflower. | Reference implementation for foliage cards, wind, LOD and export; not the sunflower generator. |
| GEN-004 | [Quaternius Ultimate Crops Pack](https://quaternius.com/packs/ultimatecrops.html) | Official page: 100+ crop models in five growth stages; FBX, OBJ, Blend; pack page marks CC0 | This particular pack is marked CC0. Do not confuse it with other Quaternius packs that may use QAL. | Excellent benchmark for stage-based model loading and day-scrubber transitions. Verify individual crop availability and object hierarchy after download. |

### 9.2 Secondary candidates and caveats

| ID | Candidate | Verified facts | Caveat / use |
|---|---|---|---|
| GEN-005 | [Meshy community Plant models](https://www.meshy.ai/tags/plant) | Current page reports 5,013+ plant models (not 39,000+). Gallery community assets are described as CC0; page lists GLB/FBX/OBJ etc. | Model count varies by category/page and is not a quality metric. Downloading requires a free account according to the page. Inspect each model and creator rights; CC0 only covers rights the uploader can grant. Meshy models are described as solid geometry rather than foliage cards, so expect potentially higher polygon cost. |
| GEN-006 | [metaverse-vegetation](https://www.jsdelivr.com/package/npm/metaverse-vegetation?tab=files) | npm/CDN listing identifies v0.1.0, MIT, ES module, Three.js point-based vegetation rendering with instanced sprite parts for grass, flowers, shrubs, trees, firs and bamboo. | The available listing does not establish the detailed wind/light-control claims in the expert note. No homepage/docs surfaced in the listing. Treat as a quick sprite-rendering experiment only; inspect source/API before adoption. |
| ENV-002 | [Poly Haven Namaqualand collection](https://polyhaven.com/collections/namaqualand) | Poly Haven lists 45 collection assets: 10 HDRIs, 5 textures and 30 models. Poly Haven describes its library as CC0. | This is a desert ecosystem collection with different species/assets, not a documented set of growth stages for one plant. Use for photoreal foliage, flowers, rocks, ground and environment-lighting references. |

### 9.3 Foliage atlas and HDRI

- [ambientCG Leaf Set 014](https://ambientcg.com/view?id=LeafSet014), [Leaf Set 023](https://ambientcg.com/view?id=LeafSet023), and other Leaf Set pages provide downloadable PBR map packages. ambientCG states its assets are CC0.
- Verify the exact package includes the opacity map before wiring it into a foliage-card material. Do not assume every JPG package contains an alpha/opacity channel; select the PNG package if needed and inspect the ZIP contents.
- In Three.js, map color data to `map` and opacity data to `alphaMap` (or a custom shader path); test color-space handling, alphaTest, side/double-sided lighting and edge halos.
- [Poly Haven](https://polyhaven.com/) is a strong first source for CC0 HDRIs and PBR materials. Pick one neutral daylight and one warm low-angle light for controlled comparison.

### 9.4 Corrections to claims in the external expert note

1. **Meshy count:** the currently indexed Plant page says 5,013+ rather than 39,000+. Counts change and should not be used as a procurement guarantee.
2. **Quaternius:** the Ultimate Crops Pack official page itself states 100+ crops and five growth stages, FBX/OBJ/Blend and CC0. This is a strong, directly evidenced recommendation.
3. **Namaqualand:** the Poly Haven collection is 30 models + 10 HDRIs + 5 textures. It is not documented as a same-species multi-stage growth pack.
4. **metaverse-vegetation:** MIT and sprite-oriented vegetation are supported by the package listing; the more specific wind/lighting API claims remain unverified.
5. **FABOTANIC:** the reported feature set is promising, but a third-party article is not sufficient license evidence. Capture the official terms and exact exported file metadata before marking approved.
6. **“No license risk”:** do not use this phrase for any third-party library. CC0 is a strong permission basis, but keep provenance and confirm the uploader owns the rights being waived.

### 9.5 Revised test order

1. **@nbot/flowers** — quickest direct test of deterministic flower morphology and sunflower preset.
2. **FABOTANIC** — test five seed variants and inspect Three.js ZIP/GLB export; verify terms directly.
3. **Quaternius Ultimate Crops Pack** — test five-stage asset loading and timeline interpolation; convert FBX/Blend to GLB only after inspection.
4. **Tevy / Grab3D sunflower models from Sections 1–3** — static whole-plant appearance, materials and lighting benchmarks.
5. **ambientCG Leaf Set + Poly Haven HDRI** — foliage card alpha and lighting baseline.
6. **SeedThree** — isolated reference lab for LOD, wind and translucency; keep outside the main app dependency graph until compatibility is proven.
7. **metaverse-vegetation** — optional 30-minute sprite experiment only if package API is straightforward.

The first technical spike should be a small comparison harness, not a full asset download dump: one deterministic flower generator, one stage-based crop pack, one static sunflower GLB, one foliage atlas, one HDRI. Record load time, mesh/material counts, triangles, draw calls, seed reproducibility, and whether parts can be controlled independently.


## 10. New sunflower asset candidates — direct shortlist review

The current research pass surfaced three additional concrete candidates. They remain unapproved until the actual files are downloaded, inspected in Blender/Three.js, and matched to the source license.

| ID | Asset | Source-declared facts | Test decision |
|---|---|---|---|
| SUN-001 (detail supplement) | [Tevy Sunflower v1](https://tevy.dev/models/sunflower) | CC0 1.0; GLB LOD0 1,880 tris / 1.1 MB; LOD1 296 tris / 273 KB; LOD2 42 tris / 93 KB; page describes a spiralled disc, golden ray florets, rough leaves and wind sway/flutter data. Fixed v1 URL: `https://tevy.dev/models/sunflower/v1/lod0.glb`. | Top priority for static whole-plant visual baseline and lightweight runtime benchmark. Check actual mesh names, material alpha/transmission, and whether wind data is exposed as vertex attributes or only described for a shader. |
| SUN-003 (detail supplement) | [Grab3D Sunflower Crop Stages](https://grab3d.com/models/nature/sunflower-crop-stages/) | CC0 1.0; GLB 1.3 MB / 18,439 tris / 1K textures; four growth stages from cotyledons to full bloom; formats include GLB, FBX, BLEND, USDZ and OBJ. | Top priority for validating stage-state mapping, multi-object visibility and stage transitions. Four static stage meshes do not prove continuous organ growth or an animated rig. |
| SUN-005 | [Innerscene Sunflower with Stem](https://www.innerscene.com/tools/library/3d-parts/sunflower-with-stem-46c9787a) | Page describes an original CC0 model, GLB 8.1 MB with materials and real-world scale dimensions. | Secondary visual comparison only; larger file and no evidence of independently animated organs. |

**Updated asset validation order**
1. SUN-001 Tevy: lowest-cost static baseline, compare against current procedural model.
2. SUN-003 Grab3D crop stages: use as a visual target at seedling / vegetative / bud / bloom; test whether parts can be extracted and aligned.
3. SUN-002 Grab3D standalone model and SUN-005 Innerscene: secondary visual/material comparisons.
4. Keep the procedural engine as the canonical state source. Imported meshes may become render adapters or reference geometry, but should not define lifecycle rules.

No model binary has been committed to `public/botanical` or `assets-src/botanical` in this pass; the source pages and declared licenses are recorded, not treated as a completed file audit.


## 11. Additional asset leads — realistic benchmark vs procedural growth

A second search pass found two more useful references and one candidate worth monitoring:

| ID | Asset | Source-declared facts | Decision |
|---|---|---|---|
| SUN-008 | [Mint Yellow Sunflower](https://mint.gg/free-3d-models/yellow-sunflower) | CC0 1.0; GLB 1.9 MB; 19,212 tris; 4 textures; source page says one mesh / one material and describes it as realistic. | Useful as a higher-detail static visual/material benchmark, but one merged mesh and one material likely limit organ-level control. Inspect before adoption. |
| GEN-007 | [FoliMesh Sunflower](https://folimesh.com/catalog/crops/sunflower) | Page describes seed-based plant variations, age control, GLB LOD0–LOD3, alpha-cut foliage cards, wind weights in vertex colors, and a root pivot. Preview is free; new accounts receive limited free downloads; paid downloads include a commercial license. | Most interesting lead for an engine benchmark because seed + age + wind weights map closely to our requirements. Not a free-commercial/CC0 choice; inspect pricing, license terms, and exported data before any use. |
| REF-001 | [ModelsXi Sunflowers](https://modelsxi.com/sunflowers) | A 3D scan of Van Gogh's 1887 still-life painting, scanned by The Met; CC0 according to the listing. | Exclude from plant-growth asset candidates: this is an artwork scan, not a separable living sunflower plant. It may be useful only as an art/lighting reference. |

### Revised benchmark plan
- **Canonical engine**: keep our own deterministic `evaluateGrowth(seed, ageDays)` state; never delegate canonical lifecycle to a third-party model generator.
- **Static appearance**: compare Tevy, Mint Yellow Sunflower and Innerscene in the same camera, scale and lighting.
- **Growth transitions**: compare our daily state reconstruction against Grab3D's four stage meshes and Quaternius' five-stage crops.
- **Seed/age deformation**: if budget/license allows, inspect FoliMesh as a benchmark for age-dependent shape and wind-weight implementation.
- **Decision gate**: no imported model becomes the production sunflower until we have actual GLB inspection, per-organ controllability results, texture/material review, license evidence and screenshot comparison.


### 11.1 Importer notes from the Tevy technical documentation

The Tevy documentation adds implementation details that affect a real importer:
- Model files are GLB with meshopt-compressed geometry and KTX2 textures.
- Three.js loading requires both `MeshoptDecoder` and `KTX2Loader`; KTX2 must call `detectSupport(renderer)`.
- The model's wind data is a per-vertex `_WIND` attribute (GLTFLoader exposes it as `_wind`): R = sway amount, G = phase, B = leaf flutter.
- Tevy says model URLs are plain HTTPS, CORS-enabled and pinned version URLs do not change. Metadata JSON is available at `/models/<slug>.json`.
- The docs explicitly distinguish pinned version URLs from mutable latest URLs; use pinned URLs for any reproducible benchmark.

Sources: [Tevy docs](https://tevy.dev/docs), [Sunflower v1](https://tevy.dev/models/sunflower).

FoliMesh's own terms add a relevant deterministic-generation claim: same parameters and seed produce the same asset. This is worth benchmarking against our pure-function engine, but its export/download is metered and commercial use requires a paid license; do not treat its browser preview as a free distributable asset.

Source: [FoliMesh terms](https://folimesh.com/terms).



## 12. Tevy Sunflower v1 — actual binary inspection (2026-12-10)

The pinned LOD0 GLB was downloaded by the Growth Lab CI job, parsed as GLB 2.0, hashed and retained in the CI artifact for reproducibility.

- Source: https://tevy.dev/models/sunflower
- Pinned download: https://tevy.dev/models/sunflower/v1/lod0.glb
- Source-declared license: CC0 1.0
- Actual downloaded size: 1,102,516 bytes
- SHA-256: `e820b5dd445f4e3a5dde404d0611ed212a0320eae26521f3ae3d6908d9f52d98`
- GLB: version 2; required extensions: `EXT_meshopt_compression`, `KHR_mesh_quantization`, `KHR_texture_basisu`.
- Scene structure: one node named `single`, one mesh named `single`, two primitives, two materials, four embedded KTX2 images.
- Vertex attributes include `POSITION`, `NORMAL`, `TEXCOORD_0`, `COLOR_0`, and custom `_WIND`.
- Material modes: one alpha-mask, double-sided foliage material; one opaque, double-sided solid material.

**Engineering conclusion:** Tevy is a strong lightweight whole-plant benchmark and a useful wind-shader reference. It is not an organ-rigged growth asset: the actual GLB contains one merged scene node and one mesh, so stem, leaves, receptacle and ray florets cannot be independently grown or hidden through node visibility. The custom `_WIND` vertex attribute is present and is a concrete input for a future custom wind shader. Its alpha-mask foliage and KTX2 textures are also useful material references.

**Adoption decision:** approve for isolated Growth Lab comparison only; do not replace the procedural engine or Garden artwork. Keep the pinned version and hash. For production integration, either write a vertex shader that consumes `_WIND`, or bake the GLB to a supported runtime format after preserving source provenance. Organ-level lifecycle remains owned by Petalya's deterministic state engine.

CI artifact: `growth-lab-browser-renders-and-asset-audit` (run `48493369523`, artifact `16375811444`). It contains the untouched GLB, inspection JSON, source/license note and five procedural-stage screenshots.


## 13. Grab3D Sunflower Crop Stages — actual binary inspection (2026-12-10)

The official Grab3D static JSON API was used to resolve the model's published GLB URL; the model was downloaded in CI and parsed as GLB 2.0. Grab3D documents this keyless API and states that its library models are CC0. Its manifest also records model origin / AI disclosure. See [Grab3D developer API](https://grab3d.com/developers/).

- Source page: https://grab3d.com/models/nature/sunflower-crop-stages/
- API record: https://grab3d.com/api/v1/models/sunflower-crop-stages.json
- Download: https://grab3d.com/dl/sunflower-crop-stages/sunflower-crop-stages.glb
- Source-declared license: CC0-1.0
- Actual file: 1,330,880 bytes; 18,439 triangles; 1K textures
- SHA-256: `22d15ffb1f695bde563a3e47941db25d7b65ca715ba7744a6059774170bd3ef1`
- GLB 2.0; 5 nodes, including one root and four named stage nodes; four distinct mesh objects and four PBR materials.
- Stage nodes: `sunflower-crop-stages_stage1` through `stage4`; each stage node references its own mesh and has no child nodes.
- 12 embedded JPEG texture images (three per stage: normal, base color, metallic-roughness).
- Origin metadata: procedural geometry; `aiContent: false`; `aiAssistedCode: true` (the Blender scripts were written with AI coding assistance).

**Engineering conclusion:** this is materially more useful for stage-state comparison than Tevy's merged mesh. Each whole-plant stage is independently addressable by node visibility. However, each stage is still a separate complete static plant mesh—not a rigged plant and not independently controllable organs. It can validate four silhouette checkpoints and stage switching, but it cannot supply continuous stem elongation, individual leaf emergence or flower opening.

**Decision:** approve for isolated Growth Lab stage benchmark only. The audit script copies the exact downloaded GLB into the build's temporary `public/botanical/sunflower/` path and retains the untouched source binary, license/source note and inspection JSON in the CI artifact. No binary is committed to the repository.

CI audit: run `48495269709`, artifact `16376756140`. Browser screenshot artifact includes the Tevy benchmark and procedural day 0/12/35/60/80. The new Grab3D renderer and screenshot were added after this run and require the next CI pass.


---

## 14. Screenshot review and first organ-system expansion (2026-12-10)

The production Chromium artifact for run `48508767255` was inspected after the capture job completed successfully. This is a code/rendering smoke pass, not visual acceptance.

### Findings from actual renders
- The procedural plant occupies too little of the viewport compared with the Tevy and Grab3D references; the Growth Lab camera composition underplays the specimen.
- Early seedling development has no distinct cotyledon pair; the current true-leaf array is doing too much work too early.
- Root growth is absent from the organ descriptor model.
- The mature render has only a modest senescence change; the seed head, drooping posture and mature dry foliage are not sufficiently expressed.
- The current stem is rendered as one continuous tube; species-specific internode values are calculated but not yet represented as visible node structure.
- The 8 art-stage references are useful shape targets, but remain image references and are not runtime geometry.

### Verified external model structure
- Tevy Sunflower v1 LOD0: one scene node, one mesh, two primitives, two materials; attributes include `_WIND`, `COLOR_0`, `NORMAL`, `POSITION`, `TEXCOORD_0`. It is a useful wind/material/whole-plant reference, not an organ rig.
- Grab3D crop stages: four separately addressable nodes and four independent meshes, one complete static plant per stage. It is useful for four silhouette checkpoints, not continuous organ growth.
- Both source pages declare CC0 1.0. Exact files, SHA-256, source notes and parsed inspection reports are retained in the CI artifact for run `48508767255`.

### Next implementation sequence
1. **Seed and emergence:** seed coat opening, hypocotyl arc, paired cotyledons, taproot and lateral roots.
2. **Vegetative architecture:** visible internode spacing, petiole geometry, alternating phyllotaxis, leaf primordia and age-specific leaf shape.
3. **Inflorescence:** receptacle, involucral bracts, two ray-floret rings, disc-floret spiral, bud swelling and progressive anthesis.
4. **Maturation:** head nod, stem curvature, petal abscission, disc darkening, seed maturation and leaf senescence.
5. **Calibration:** compare 8 art keyframes and 4 Grab3D silhouettes; add fractional-day snapshots between each checkpoint.

The first code increment adds deterministic root-system and cotyledon descriptors, renders the cotyledon pair, and increases specimen scale in the isolated Growth Lab. Roots are represented in the renderer-neutral model first; a dedicated soil cutaway/debug view is a later visual task so roots are not misleadingly drawn above ground.


## 15. Visible stem nodes and petiole architecture (2026-12-10)

The next organ-system increment turns the previously calculated internode/node pattern into visible architecture inside the isolated Growth Lab:

- The renderer-neutral stem descriptor now includes deterministic node attachment heights.
- Leaf organs expose a petiole-length parameter that develops with lamina unfolding.
- The 3D renderer adds subtle stem node collars at the leaf attachment levels and a narrow petiole segment before each leaf blade.
- Existing 137.5-degree phyllotaxis and node timing remain the source of leaf placement; the new geometry does not change organ counts or lifecycle stage order.

The Quaternius Ultimate Crops Pack is confirmed by its official page as a CC0 pack of 100+ crops in five growth stages (FBX/OBJ/Blend). Its official summary does not establish that it contains a sunflower, so inspect the actual download manifest before assigning it a sunflower benchmark role. Source: https://quaternius.com/packs/ultimatecrops.html.

The additional CC0 plant-biology models for seed germination and root anatomy are anatomical teaching references, not sunflower growth rigs. They should inform shape/structure, not be imported as runtime plant meshes.

Validation target for this increment: ensure node attachment arrays remain deterministic and bounded, petioles exist only on emerged true leaves, and the production Growth Lab render remains stable.


## 16. Inflorescence expansion and maturation descriptors (2026-12-10)

The next procedural increment gives the sunflower capitulum independent continuous parameters for receptacle expansion, involucre/bract scale, ray-floret abscission, disc maturity and head droop. These remain derived from deterministic biological age and the existing long-term environment response; ray/disc floret topology and lifecycle stage order remain fixed. Lower leaves now enter senescence earlier than upper leaves, reflecting their older position on the stem. Growth Lab rendering uses these values to swell the receptacle, scale the bracts, progressively retract ray florets, darken the disc and incline the mature head. This is a procedural approximation for calibration against botanical references, not a claim of a validated sunflower cultivar model.
