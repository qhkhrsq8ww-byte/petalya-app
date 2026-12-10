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
