# Petalya Botanical Engine 技术实施规格 v1.1

> 状态：实施基线 / Phase 0 开发规格  
> 日期：2026-12-10  
> 对应产品：Petalya  
> 目标仓库：`qhkhrsq8ww-byte/petalya-app`  
> 分支：`docs/petalya-botanical-engine-v1.1`  
> 上游依据：`Petalya_云养花完整技术方案 v1.0`、仓库现有产品实施与重置文档  
> 本文性质：技术实施规格，不代表已完成代码实现或视觉验收。

---

## 0. 执行摘要

Petalya 不应依赖一套通用“植物动画插件”来决定植物如何生长。产品的核心资产是**确定性、可回放、可个体化的植物生长模型**；渲染引擎负责把某个时间点的植物状态表现得可信、细腻、有生命感。

Phase 0 采用以下组合：

- **Blender**：向日葵器官资产母版与材质制作。
- **Three.js + React Three Fiber**：Web 端 3D 场景和渲染。
- **自研 Growth Engine**：物种阶段、日龄、个体参数、器官生长参数的纯函数计算。
- **EZ-Tree**：仅作为未来树类植物生成器的候选原型，不作为向日葵花朵生成器，也不作为核心运行时依赖。
- **Growth Lab**：独立开发验证页，不接入正式 Garden，不迁移现有产品流程。

核心计算约定：

```ts
plantState = evaluatePlant({
  species,
  seed,
  plantedAt,
  asOf,
  careLog,
});
```

同样的物种配置、seed、种植时间、目标时间和养护日志，必须得到相同的逻辑状态与渲染参数。离线期间不运行逐帧模拟；用户回来时直接计算当前状态。

**Phase 0 的第一目标不是做完整云养花功能，而是证明：同一株向日葵能够从种子到盛开，以器官级参数变化呈现可信生长，并且任意时间点可重建。**

---

## 1. 现有仓库基线与边界

### 1.1 仓库现状

目标仓库是新实现仓库，不是旧项目的整体迁移副本。当前 README 与实施计划说明：

- 当前已有 Next.js 应用基础和初始 Garden 壳层。
- 向日葵已有 8 个视觉关键节点、6 个逻辑生命周期阶段的既定产品结构。
- posture 为 Flourishing / Poised / Resting，且与 lifecycle 独立。
- 向日葵仅保留自然参考周期，移除 35 天虚拟模式；当前以 NDSU 北达科他区域 GDD 阶段阈值为优先、119 天日历参考为 fallback。
- Garden 的正式艺术资产槽位仍需经过审查的向日葵资产。
- Archive、Friends、You 仍有未完成的导航壳层。
- 健康趋势不得被表达为诊断；不能让单日异常直接控制植物生命周期。
- 不应将旧仓库代码或未审查资产批量迁入。

### 1.2 本项目明确不做的事

Phase 0 不做：

- 改写正式 Garden、Archive、Friends、You。
- 替换现有向日葵艺术资产或覆盖原始母版。
- 接入 HealthKit、Google Fit 或其他健康数据源。
- 实现账号、云同步、付费或社交。
- 实现枯萎惩罚、断签、排行榜、积分任务。
- 将 EZ-Tree 用作向日葵花盘、花瓣和叶片的最终生成方案。
- 为每一个日龄永久保存一份完整 mesh 文件。

### 1.3 产品基线冲突：必须显式管理

上传的技术方案 v1.0 使用 80 天向日葵周期，并给出 0–80 天的阶段区间；仓库原有产品文档曾定义 35/85 天双模式；该规则已由 2026-12-11 的自然单周期决策取代，仍保留 8 个视觉关键节点和 6 个逻辑阶段。

现在不再维护双时间尺度。Growth Engine 优先接收累计 GDD，并以 NDSU 阶段阈值驱动发育；未提供 GDD 时才使用 119 天北达科他区域日历参考。该日历值不是全球通用常数。

类似地，v1.0 提议养护数据影响叶茂、花色、花头大小等质量维度；仓库现有产品实施文档还定义了 growthPace 与健康趋势的边界。Phase 0 不接健康数据、不实现养护加成。后续必须先确定唯一产品规则，再进入实现。

---

## 2. 最终技术架构

```
Product Time / plantedAt / asOf
             |
             v
     Growth Clock Adapter
             |
             v
   Deterministic Growth Engine
   - species config
   - stage evaluator
   - seeded variation
   - care modifiers (future)
             |
             v
     Botanical State Model
   - stem parameters
   - leaf parameters
   - bud parameters
   - flower parameters
   - growth events
             |
             v
       Geometry Builder
   - Blender-authored parts
   - parameterized organ geometry
   - optional procedural generator
             |
             v
     Three.js / R3F Renderer
   - materials / translucency
   - lighting / shadows
   - wind shader
   - local event animation
             |
             v
        Growth Lab
   - date/day scrubber
   - seed switcher
   - stage/event inspection
   - performance diagnostics
```

### 2.1 核心职责分离

| 层 | 负责 | 不负责 |
|---|---|---|
| Growth Clock | 将 plantedAt 与 asOf 转成稳定日龄 | 不播放动画 |
| Growth Engine | 计算阶段、器官参数和事件 | 不创建 Three.js 对象 |
| Variation | 从 seed 得到确定的个体差异 | 不调用 Math.random |
| Geometry Builder | 根据器官参数构建/更新几何 | 不决定生命周期规则 |
| Renderer | 材质、光照、风、镜头和过渡 | 不推导植物年龄 |
| Growth Lab | 验证任意日龄、参数与视觉质量 | 不写正式用户数据 |

### 2.2 确定性要求

- 所有生长计算必须是纯函数或可测试的确定性模块。
- 禁止在生长逻辑中使用 `Math.random()`、当前系统时间隐式读取、非确定网络数据。
- 所有时间输入显式传入；统一 UTC 时间戳或明确的产品时区规则。
- 相同输入必须输出相同结果。
- 结果不能依赖渲染帧率、用户是否打开 App、设备性能或动画是否播放。
- 动画只负责表现“状态变化”，不能反向修改状态。

---

## 3. 推荐目录结构

先在仓库内建立隔离的实验目录；Phase 0 通过后再决定是否提升为正式 domain 模块。

```
app/
  dev/
    growth-lab/
      page.tsx

src/
  botanical/
    core/
      types.ts
      clock.ts
      evaluate-plant.ts
      evaluate-stage.ts
      evaluate-events.ts
      hash-seed.ts
      mulberry32.ts
      variation.ts
      curves.ts
    species/
      sunflower/
        config.ts
        growth-profile.ts
        organ-profile.ts
        events.ts
    geometry/
      contracts.ts
      sunflower/
        build-stem.ts
        build-leaves.ts
        build-bud.ts
        build-flower.ts
    render/
      BotanicalScene.tsx
      PlantInstance.tsx
      materials/
        leaf-material.ts
        petal-material.ts
      shaders/
        wind.glsl
        translucency.glsl
    cache/
      geometry-cache-key.ts
    __tests__/
      determinism.test.ts
      clock.test.ts
      stage.test.ts
      variation.test.ts

public/
  botanical/
    sunflower/
      models/
      textures/
      hdri/

docs/
  PETALYA-BOTANICAL-ENGINE-IMPLEMENTATION-SPEC-v1.1.md
  botanical/
    ASSET-PIPELINE.md
    GROWTH-LAB-ACCEPTANCE.md
```

目录可以按仓库实际 alias、测试框架和 app router 约定微调；不得为了套用目录结构而重排无关业务代码。

---

## 4. TypeScript 核心接口

以下是建议的领域契约。具体实现时应优先复用仓库已有类型，避免出现第二套互相冲突的 Species、LifecycleStage 或 Posture 类型。

### 4.1 基础类型

```ts
export type PlantDay = number;

export type GrowthStage =
  | "germination"
  | "emergence"
  | "leaf-development"
  | "stem-elongation"
  | "bud-formation"
  | "blooming"
  | "seed-development"
  | "maturation";

export interface PlantIdentity {
  plantId: string;
  speciesId: string;
  seed: string;
  plantedAt: string; // ISO-8601 UTC instant
}

export interface GrowthEvaluationInput {
  identity: PlantIdentity;
  asOf: string; // ISO-8601 UTC instant
  species: SpeciesDefinition;
  careLog?: readonly CareEntry[];
}

export interface GrowthEvent {
  id: string;
  day: PlantDay;
  type:
    | "emergence"
    | "leaf-unfold"
    | "stem-elongation"
    | "bud-formation"
    | "flower-open"
    | "seed-development";
  organId?: string;
  intensity: number; // 0..1
}

export interface PlantGrowthState {
  plantId: string;
  speciesId: string;
  seed: string;
  ageDays: PlantDay;
  stage: GrowthStage;
  normalizedProgress: number; // 0..1 within configured lifecycle
  organs: PlantOrganState;
  events: readonly GrowthEvent[];
  variation: PlantVariation;
  stateHash: string;
}
```

### 4.2 器官状态

```ts
export interface PlantOrganState {
  stem: {
    visibleLength: number;
    baseRadius: number;
    curvature: number;
    woodiness: number;
  };
  leaves: readonly {
    id: string;
    insertion: number; // normalized position on stem
    azimuth: number;
    size: number;
    unfold: number; // 0..1
    curl: number;
    droop: number;
  }[];
  bud: {
    visible: boolean;
    scale: number;
    openness: number;
    orientation: number;
  };
  flower: {
    visible: boolean;
    headScale: number;
    petalCount: number;
    petalSpread: number; // 0..1
    hueOffset: number;
    orientation: number;
  };
}
```

器官参数应当是渲染无关的数据。不要在这里放 THREE.Mesh、BufferGeometry、Material 或 React 状态。

### 4.3 物种配置

```ts
export interface SpeciesDefinition {
  speciesId: string;
  displayName: string;
  lifecycleDays: number;
  stages: readonly {
    id: GrowthStage;
    startDay: number;
    endDay: number;
  }[];
  growthCurves: {
    stem: CurveDefinition;
    leafCount: CurveDefinition;
    leafSize: CurveDefinition;
    budScale: CurveDefinition;
    flowerOpen: CurveDefinition;
  };
  variation: {
    stemLength: [number, number];
    stemCurvature: [number, number];
    leafCount: [number, number];
    leafAzimuthJitter: [number, number];
    flowerHeadScale: [number, number];
    bloomDayOffset: [number, number];
  };
}

export type CurveDefinition =
  | { type: "linear"; from: number; to: number }
  | { type: "smoothstep"; from: number; to: number }
  | { type: "sigmoid"; from: number; to: number; steepness: number }
  | { type: "keyframes"; points: readonly [number, number][] };
```

物种 schema 不应把向日葵的器官结构硬编码成所有植物的通用字段。未来树类可有 branches，草本可有 culms，花卉可有 petals；通过器官模型扩展，而不是强行把所有物种压成一棵树。

### 4.4 养护日志（未来接口，Phase 0 不接入）

```ts
export interface CareEntry {
  date: string; // YYYY-MM-DD in an explicitly selected product timezone
  score: number; // normalized 0..1
  sourceVersion?: string;
}
```

健康原始数据不进入 Growth Engine，不从渲染层读取。是否允许 careLog 影响 growth pace 或仅影响质量参数，必须在产品规则层先行定稿。

---

## 5. Growth Engine 计算规范

### 5.1 时间换算

```ts
export function getPlantAgeDays(
  plantedAt: string,
  asOf: string,
): number {
  const start = Date.parse(plantedAt);
  const end = Date.parse(asOf);
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    throw new Error("Invalid plant time input");
  }
  return Math.max(0, Math.floor((end - start) / 86_400_000));
}
```

上述实现是 UTC elapsed-day 的基础版本。若产品采用用户本地自然日，则需另行定义 timezone 与夏令时规则；不可混合使用 UTC elapsed day 和本地日历日。

### 5.2 阶段评估

- 阶段边界由 species config 定义。
- 区间统一采用闭开区间 `[startDay, endDay)`，最后阶段包含生命周期终点。
- 每个日龄只命中一个阶段。
- 负日龄 clamp 为 0；超过生命周期的行为由物种定义（成熟、结籽或静态保持），不可自动判定为死亡。
- Stage 只表达生命周期；Flourishing / Poised / Resting 仍是独立 posture，不得混为一个枚举。

### 5.3 曲线与累计

Growth Engine 采用两层模型：

```
dailyGrowth = baseCurve(day) + optionalCareBonus(day)
organState = mapGrowthToOrganParameters(accumulate(dailyGrowth[0..day]))
```

Phase 0 只实现 baseCurve。care bonus 留接口但不启用。

建议以解析曲线或阶段内关键帧计算器计算当前值，不必逐日累加完整 mesh，也不必把 80 份 mesh 持久化。若需要累计积分，须保证计算复杂度可控，并用缓存避免每次渲染从第 0 天重算。

### 5.4 个体化与随机数

- 字符串 seed → 稳定 hash → mulberry32 PRNG。
- 随机数流按固定参数名/索引消费，避免新增一个参数导致后续所有参数整体漂移。
- 更推荐为每个变异参数派生独立子 seed，例如 `hash(seed + ":leaf-count")`。
- 输出范围 clamp 在物种配置范围内。
- 同一 seed 在不同设备与刷新后结果一致。
- 个体差异应保持自然、细微；不要用极端参数制造怪异植物。

### 5.5 状态 hash

`stateHash` 至少由以下规范化输入生成：

- species config version
- seed
- plantedAt
- ageDays
- careLog version/hash（Phase 0 可省略）

用于测试、缓存与回归比较。不要将 JSON 对象属性的偶然序列化顺序当作稳定 hash 协议。

---

## 6. 几何生成与 Blender 资产规范

### 6.1 向日葵优先手工器官资产

向日葵的关键视觉部位应由可控的手工资产构成：

1. 茎：可参数化延长的曲线或分段网格。
2. 叶片：叶片母版，带 UV、法线、透光信息和风权重。
3. 花苞：闭合花苞壳体。
4. 花盘：中心盘体与纹理/细节。
5. 花瓣：单瓣母版，围绕花盘按数量、角度、弯曲、展开程度实例化。
6. 子叶/幼叶：早期生长专用资产。

每个器官资产要有明确 pivot、单位尺度、朝向约定和命名规范。花瓣 pivot 应适合绕花心旋转展开；叶片 pivot 应位于叶柄连接处。

### 6.2 GLB 导出约定

- 使用 glTF/GLB。
- 统一单位与坐标轴；导出后在 Three.js 场景中验证。
- 纹理尺寸分级，避免不必要的 4K 贴图。
- 命名采用稳定语义名，如 `sunflower_leaf_primary`、`sunflower_bud_closed`。
- 保留 Blender 原始工程文件，不覆盖母版。
- 资产来源、作者、许可证、修改记录写入资产清单。
- 任何外部贴图必须核查商用许可与署名要求。

### 6.3 几何策略

- 近景主叶、花瓣优先真实几何，远处次级叶片可评估 cutout card。
- 重复花瓣/叶片使用 instancing。
- 生长通过器官数量、尺度、曲率、展开度和位置参数变化呈现。
- 不依赖整株 PNG 序列替换来伪装连续生长。
- 拓扑可以在不同日龄变化；相邻日龄的视觉过渡由器官级事件动画或短 crossfade 处理。

### 6.4 EZ-Tree 的使用边界

EZ-Tree 是树类程序化生成候选，不是本项目第一株向日葵的资产答案。

只有满足以下条件才进入依赖评估：

- 实际安装、运行、导出 GLB 的最小实验通过。
- 输出几何可被 R3F 稳定加载。
- seed 可重复生成相同结构。
- 许可证与依赖树满足项目要求。
- 输出形态符合目标物种；不能因为它能生成树就认为它能生成真实向日葵。
- 性能与几何复杂度符合目标设备。

在验证前，不将 EZ-Tree 作为生产依赖写入核心模块。Phase 0 向日葵使用 Blender 器官资产 + 自研参数装配器。

---

## 7. 渲染规范

### 7.1 叶片与花瓣透光

优先级最高。目标是在逆光下呈现薄叶和花瓣的透光，而不是塑料片或不透明纸片。

实施顺序：

1. 正确的叶片/花瓣几何厚度与法线。
2. alpha cutout 与背面光照。
3. 透光贴图或厚度参数。
4. 在确认基础材质表现后，再评估自定义 shader 注入。

不要一开始就对所有材质使用昂贵的 transmission。先用一片主叶和一片花瓣做材质样板，进行正光、侧光、逆光对比。

### 7.2 光照与色彩

- HDR 环境贴图作为 IBL。
- 主方向光提供明确日照方向。
- 接触阴影避免植物漂浮。
- 采用 ACES 类色调映射并固定曝光基准。
- Bloom、景深、暗角只作轻量辅助，不能掩盖模型和材质问题。

### 7.3 风场

- 器官顶点写入风权重。
- 茎、叶柄、叶片采用不同振幅与频率。
- 以世界坐标或稳定实例 seed 派生相位，避免多株植物同步摇摆。
- 尊重 prefers-reduced-motion；关闭或降低动态风场。
- 风只影响视觉，不改变 Growth Engine 的逻辑状态。

### 7.4 局部事件动画

- 新叶出现：从芽点轻柔展开。
- 花苞出现：短时 scale 与姿态变化。
- 开花：花瓣绕花心展开。
- 日龄切换：仅对确实变化的器官播放短过渡。
- 用户拖动回顾时间轴时，不应每经过一天都强制播放完整入场动画。

---

## 8. Growth Lab 交互与调试功能

路由建议：`/dev/growth-lab`。仅开发环境可见，不能出现在正式用户导航。

### 8.1 必备能力

- 显示一株向日葵 3D 场景。
- 日龄滑杆：0 → 当前配置生命周期终点。
- 输入 seed；切换 seed 后可观察个体差异。
- 显示当前 day、stage、关键器官参数。
- 支持上一天、下一天、跳到阶段起点/终点。
- 支持固定相机与固定光照基准。
- 支持“重置到同一输入”验证确定性。
- 显示 FPS 或基础渲染耗时（开发诊断）。

### 8.2 不需要的功能

- 用户登录、云端存档。
- 健康数据授权。
- 积分、任务、排行榜。
- 多物种选择器（Phase 0 只验证向日葵）。
- 分享、通知、正式 Archive。

### 8.3 验收素材

至少提供以下日龄截图/录屏：

- Day 0：种子/播种起点。
- 破土与子叶。
- 幼苗真叶阶段。
- 茎伸长阶段。
- 花苞形成与膨大。
- 初开、盛开。
- 花期后段/结籽（如果当前资产与时间配置覆盖）。

---

## 9. 缓存、Worker 与性能策略

### 9.1 不要过早做复杂缓存

Phase 0 首先证明几何构建成本。缓存 key 建议：

```
geometryKey = hash(
  speciesId,
  speciesVersion,
  seed,
  ageDays,
  geometryVersion
)
```

若未来启用 careLog 对几何质量的影响，再把规范化 careLog hash 纳入 key。

### 9.2 Worker

只有在 profile 证明几何构建阻塞主线程时，才将纯数据计算或 geometry buffer 构建迁入 Web Worker。Worker 不能访问 DOM 或 React；传入和返回可结构化克隆的数据/TypedArray。

### 9.3 性能验收目标

上传方案提出桌面五株同屏 60fps 与单株三角面预算。v1.1 将其作为目标而非未经测量的承诺：

- Growth Lab 单株目标：常见桌面设备稳定 60fps。
- 几何预算：先记录真实三角面、draw call、纹理内存，再确定最终上限。
- 五株同屏：Phase 1 再做压测，不作为 Phase 0 通过的必要条件。
- 测试环境、浏览器、分辨率、设备信息必须随性能结果记录。
- 移动端性能单独测试，不以桌面结果推断。

---

## 10. 测试与验收

### 10.1 单元测试

- 时间换算：同一输入固定输出；未来 plantedAt clamp 为 day 0；非法日期报错。
- 阶段映射：每个边界日只落入一个阶段。
- 曲线：输出有限值，不出现 NaN/Infinity，范围 clamp 正确。
- Seed：相同 seed 完全一致；不同 seed 在合理范围内产生差异。
- 个体化：参数不超物种边界。
- 状态重建：任意日龄跳转结果与从起点顺序求值结果一致。
- 事件：同一日龄的事件列表稳定且不重复。

### 10.2 Growth Lab 验收门槛

必须全部通过：

1. **不是图片换帧**：植物主要形态变化来自器官参数/几何，不是整株图片序列替换。
2. **任意时间可恢复**：刷新页面后输入同样参数，得到同样日龄状态。
3. **确定性**：相同 seed 和时间输入，逻辑状态与几何参数一致。
4. **视觉可信**：叶片、花瓣逆光表现自然；无明显塑料感。
5. **事件可控**：生长事件只在指定状态变化时播放，不影响状态计算。
6. **性能可测**：记录目标桌面环境下帧率、draw call、三角面和加载时间。
7. **产品隔离**：不改变正式 Garden 的任何行为和数据。

若透光、几何质感无法达到目标，应先调整资产与材质；仍不达标再评估固定镜头 2.5D 降级方案，而不是提前引入更重的引擎。

---

## 11. 实施阶段与交付物

### Phase 0A — 基础骨架

交付：

- Growth Lab 路由与固定场景。
- 核心类型、时钟、阶段 evaluator。
- seed hash 与 PRNG。
- 一组临时向日葵器官资产用于验证。

验收：日龄滑杆能改变逻辑参数；同输入刷新可重建。

### Phase 0B — 器官几何

交付：

- Blender 向日葵器官母版。
- GLB 导出与资产清单。
- 茎、叶、花苞、花盘、花瓣参数装配器。

验收：多个日龄由同一套器官系统生成不同形态，不依赖整株图片切换。

### Phase 0C — 真实感材质

交付：

- 叶片透光样板。
- 花瓣透光样板。
- HDRI / 主光 / 阴影配置。
- 基础风场。

验收：正光、侧光、逆光三组对比通过视觉审查。

### Phase 0D — 稳定性与决策

交付：

- 单元测试。
- Growth Lab 演示录屏。
- 性能记录。
- 资产许可证清单。
- Phase 0 复盘：继续全 3D，还是首页固定镜头 2.5D + 内部 3D。

Phase 0 完成后，才决定 Phase 1 是否将 Growth Engine 接入正式 Garden。

---

## 12. Phase 1–4 路线图

| 阶段 | 主要内容 | 进入条件 |
|---|---|---|
| Phase 1 | 向日葵全生命周期、seed 个体化、5 株错峰、风场和事件动画 | Phase 0 验收通过；产品时间尺度冲突已裁决 |
| Phase 2 | careLog、设备端聚合、养护增益与回顾高光 | 健康数据隐私与养护规则定稿 |
| Phase 3 | 第二物种、Worker、五株压测、缓存、回顾导出 | 单物种架构稳定；第二物种证明 schema 可扩展 |
| Phase 4 | seed 遗传、通知、可选枯萎/复活与分享体验 | 产品价值验证，不以任务化或惩罚驱动 |

---

## 13. 风险清单

| 风险 | 对策 |
|---|---|
| 旧 35/85 天双模式与自然单周期决策冲突 | 已由自然单周期决策取代；以 GDD 为主、区域日历 fallback |
| 通用树生成器无法生成真实向日葵 | 向日葵使用 Blender 器官资产，不依赖 EZ-Tree |
| 早期日龄视觉变化过小 | 通过事件密度与艺术化节奏改善，但不得伪称真实生物时间 |
| 植物像塑料 | 优先修正几何、法线、透光、光照和粗糙度 |
| shader 定制维护成本高 | 先做材质样板；仅在原生材质不足时注入 shader |
| 几何构建卡主线程 | profile 后再启用 Worker |
| 养护数据造成压力或健康攀比 | 不展示排名；只做温和、可选的质量表达 |
| 客户端时间变化造成状态跳变 | 正式产品使用可信 plantedAt 与明确时间规则 |
| 外部资产许可证不清 | 每项资产记录来源、许可、作者和修改记录 |
| 实验污染正式产品 | 独立 dev 路由、独立模块，不修改 Garden |

---

## 14. 开发执行清单

### Phase 0

- [ ] 确认仓库现有测试框架、路径 alias 和 R3F 依赖现状。
- [ ] 新建独立 Growth Lab 路由。
- [ ] 定义/复用植物领域类型。
- [ ] 实现显式时间输入与日龄计算。
- [ ] 实现阶段 evaluator 和曲线工具。
- [ ] 实现 seed hash + mulberry32。
- [ ] 编写确定性与边界单测。
- [ ] 制作向日葵器官资产母版。
- [ ] 导出 GLB 并验证坐标、pivot、材质。
- [ ] 实现器官参数装配器。
- [ ] 实现叶片/花瓣透光样板。
- [ ] 加入固定 HDRI、主光与阴影。
- [ ] 加入轻量风场与 reduced-motion 处理。
- [ ] 记录性能与视觉验收结果。
- [ ] 完成 Phase 0 复盘，决定 Phase 1 进入条件。

### Phase 0 禁止事项

- [ ] 不在正式 Garden 中替换现有植物实现。
- [x] 已移除 35 天虚拟模式；自然参考阶段优先使用累计 GDD。
- [ ] 不在未验证前将 EZ-Tree 加入核心依赖。
- [ ] 不将健康原始数据传入渲染或生长模块。
- [ ] 不将 Math.random 用于任何可持久化的个体参数。
- [ ] 不将完整逐日 mesh 作为默认持久化策略。

---

## 15. 参考项目与官方文档

以下为候选技术资料，不等于已通过 Petalya 集成验证：

- EZ-Tree: https://github.com/dgreenheck/ez-tree
- Three.js: https://threejs.org/docs/
- React Three Fiber: https://r3f.docs.pmnd.rs/
- Blender glTF manual: https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html
- glTF specification: https://registry.khronos.org/glTF/
- Poly Haven: https://polyhaven.com/

开源项目的当前维护状态、版本兼容性、许可证和导出质量，必须在依赖引入前重新核验。

---

## 16. 决策记录

| 决策 | 当前结论 | 状态 |
|---|---|---|
| 生命周期计算 | 确定性纯函数，按日龄重建 | 已定 |
| 形态表达 | 器官级参数化 + 局部事件动画 | 已定 |
| 向日葵建模 | Blender 手工器官母版 | Phase 0 采用 |
| Web 渲染 | Three.js + React Three Fiber | 采用 |
| 树类程序化生成 | EZ-Tree 候选 | 待验证，不进入向日葵核心 |
| 养护数据 | Phase 0 不接入 | 延后 |
| 时间尺度 | 采用 GDD 阶段阈值，119 天区域日历仅作 fallback | 已按自然单周期决策更新 |
| 首页 2.5D / 3D | Growth Lab 先验证单株 3D，再决定产品呈现 | 待验证 |
| 正式 Garden 集成 | Phase 0 通过后再做 | 暂不执行 |

**最终原则：Growth Engine 决定植物是什么样；Renderer 决定用户如何看见它；动画不能替代生长逻辑。**


## Renderer-independent organ model (Phase 0C)

The Growth Engine produces canonical biological state. The botanical organ model converts that state into renderer-neutral organ descriptors, and the renderer is responsible only for geometry/material/lighting/animation.

```text
Growth Clock → Growth Engine → Plant Organ Model → Three.js Renderer
  timestamps     seed + age      stem / leaves / flower    meshes + materials
```

- Module: `src/botanical/core/organs.ts`
- Public function: `describePlantOrgans(growth: GrowthState): PlantOrganModel`
- Output: stem descriptor, ordered leaf descriptors (stable IDs, angle, height ratio, length, droop, senescence), and optional flower descriptor.
- The module imports no React, Three.js, browser APIs, random source, timers, or storage.
- Current renderer now consumes the organ descriptors for stem/leaf placement and flower parameters. Geometry and materials remain renderer-owned.
- Determinism is covered by `tests/botanical-organs.test.mjs`; stage progression, organ count and finite parameters are asserted.

This is the first separation boundary, not a final botanical morphology model. Next refinements should introduce species-specific organ topology (alternate leaf phyllotaxis, internode lengths, leaf shape profiles, capitulum/receptacle and ray/disc florets) as data, while keeping the organ descriptor interface stable. Do not add a generic plant model that erases species-specific architecture.


## Phase 0C — sunflower-specific continuous organ growth

The prototype now separates a species profile from the renderer:

- `src/botanical/species/sunflower.ts` defines Helianthus annuus morphology controls: 137.5° phyllotactic divergence, node count and timing, internode count, leaf proportions, capitulum ray-floret and disc-floret counts.
- `growth.ts` now preserves fractional natural-reference age instead of flooring to whole days. Seed-derived phenotype controls include phyllotaxis phase, internode scale, leaf shape and ray-floret scale, in addition to stem lean, leaf spread and bloom scale.
- `organs.ts` describes stable leaf primordia with continuous visibility/unfold curves, node positions, golden-angle arrangement, stem internode descriptors, and capitulum composition. It remains renderer-independent.
- Growth Lab's day scrubber samples quarter-day increments. Offline reconstruction remains deterministic because all phenotype variation is derived from the seed and all age-dependent values are pure functions.

Regression coverage includes fractional-age preservation, continuous leaf emergence, golden-angle leaf divergence, internode topology, floret counts, per-seed phenotype stability and finite organ parameters across representative ages.

**Calibration caveat:** the sunflower profile is a species-specific engineering scaffold, not a peer-reviewed botanical parameter set. Exact node timing, leaf dimensions, head diameter and floret counts must be calibrated against selected botanical references and the target cultivar. Internode descriptors are now exposed by the core but the current renderer still uses a continuous tapered stem mesh; per-internode geometry is a next implementation step.


---

## Phase 0C+ — Rhythm-to-environment response (experimental, not health inference)

A new optional environment input may modulate the sunflower's morphology and phenology:
- light-like cue: low values create bounded shade stretch; higher values support bloom potential and leaf spread;
- water-like cue (sleep): affects a gentle leaf turgor/droop response and bounded flower-longevity pressure;
- temperature-like cue (heart-rate trend): gently shifts biological pace and stress window.

The human-rhythm adapter is deliberately metaphorical and opt-in:
- movement regularity -> light-like cue;
- sleep sufficiency/regularity -> water-like care-rhythm cue (a metaphor, never a hydration estimate);
- long-term heart-rate trend -> temperature-like rhythm cue (never interpreted as body temperature).

The adapter accepts only normalized 0..1 summaries. It must not ingest raw heart-rate values, diagnose health, infer actual soil moisture, or punish missing data. Missing values default to neutral 0.5. Environment is optional; omitting it preserves a neutral baseline. All responses are bounded and deterministic for replay. This mapping is an interaction metaphor requiring product validation, not a biological claim.


## 历史决策记录 — 健康趋势响应范围（已被最新决策取代）

此前曾讨论将健康趋势限制为只影响生长速度和姿态，并禁止其直接影响器官形态与花期。**该限制已由下方“最新产品决策 — 健康趋势可影响多维植物表现（解除冻结）”正式取代，不再作为当前产品规则。**

当前规则以最新决策章节为唯一准则：movement、sleep、long-term heart-rate trend 经归一化和平滑后，可影响生长速度、姿态、叶片形态、花色与花期；器官数量和物种拓扑、生命周期阶段顺序仍保持稳定。



## 最新产品决策 — 健康趋势可影响多维植物表现（解除冻结）

本节为最新决策，覆盖此前所有关于健康趋势仅影响速度/姿态或禁止直接影响器官形态的限制。归一化、平滑后的长期节律趋势可通过以下映射共同影响：

- movement → light-like cue：允许影响生长速度、姿态、叶片形态、花色与花期。
- sleep → water-like cue：允许影响生长速度、姿态、叶片形态、花色与花期。
- long-term heart-rate trend → temperature-like cue：允许影响生长速度、姿态、叶片形态、花色与花期。

实现必须温和、连续、有界和确定性；缺失输入采用中性值，不做惩罚或诊断，不使用单日噪声直接驱动外观。花期和阶段边界可受影响，但阶段顺序不得改变，器官数量/物种拓扑仍由物种配置决定。心率趋势是温度节律的产品隐喻，不是真实体温估计；睡眠是水分节律隐喻，不是真实水分测量。


## 节律连续性与视觉验收 — 2026-12-10

### 连续性与边界
- 节律输入固定为归一化 0..1，输入边界由 adapter clamp；缺失/非数值保持中性 0.5。
- pace、叶片活力/挺度、花盘潜力、花色偏移/饱和度、花期长度与姿态倾斜均为有界连续参数；姿态标签是区间分类，渲染姿态则使用连续倾斜值，避免在分类阈值处跳变。
- 物种器官拓扑、舌状花/管状花数量和阶段顺序不随节律变化；节律只调节进程、器官尺度/姿态和花色/花期表达。
- 自动化测试覆盖中性点邻域连续性、0/1 极端值、不同日龄有限边界，以及 0.25 日采样下生命周期阶段不逆行。

### 浏览器视觉对照
- Growth Lab URL 支持固定 movement、sleep、heartRateTrend 三项输入，便于同 seed、同日龄重复对照。
- CI 将生成 day 60 的中性、低、高综合节律，以及三个单变量低值对照截图。
- Grab3D CC0 向日葵参考模型将分别截取四个阶段，供幼苗、营养生长、花苞、盛花轮廓对照；Tevy 仍作为整株材质/风动参考。
- 静态参考模型只能校验轮廓阶段，不证明器官级连续生长；浏览器截图需人工检查后才能完成视觉验收。

### 当前状态
- 自动化边界测试与截图任务已加入；以本节修改后的最新分支头 CI 和截图人工检查结果为准。不得用早期截图替代本轮节律截图。


### Existing art-stage and posture references
- The Growth Lab page now includes the repository's eight existing sunflower stage illustrations as a visual strip, plus the three existing Flourishing / Poised / Resting posture illustrations.
- The eight stage PNGs are stored as Git LFS objects under `recovery/figma-make-export-2026-12-07/art/sunflower/round-2-final/final/`; CI fetches only this directory's eight PNG objects and copies them into the temporary build's public asset path. No generated or modified art is committed.
- The three posture PNGs are already present as normal tracked assets under `public/art/sunflower/living-states/`.
- Visual review must compare the procedural plant to these assets at corresponding life stages and posture states. The 8-stage art set is a visual target/reference only; it is not proof of botanical measurements or a rigged growth model.
