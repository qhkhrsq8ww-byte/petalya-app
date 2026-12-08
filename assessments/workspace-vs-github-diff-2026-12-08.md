# 本地工作区 vs GitHub 归档：差异对比

**日期**：2026-12-08
**对比基准**：
- **GitHub**：`petalya2027/petalya-app` main 分支 `recovery/figma-make-export-2026-12-07/`（12-07 归档快照，提交 `1d129682`）
- **本地**：`G:/b/Petalya植物艺术体验设计/`（12-08 全新导出）
- **方法**：逐文件 SHA256 比对，排除 `.git` 与归档清单 `SHA256SUMS.sha256`

---

## 一、总览

| 项目 | GitHub 归档 | 本地当前 | 变化 |
|---|---|---|---|
| 文件数 | 239 | **448** | **+209** |
| 容量 | 149,417,581 B（142.52 MB） | **244,989,220 B（233.64 MB）** | **+95,557,484 B（+91.15 MB）** |
| 新增 | — | — | **209 文件** |
| 修改 | — | — | **14 文件** |
| 删除 | — | — | **0 文件** |
| 未变 | — | — | 225 文件 |

> **零删除**。原有 239 个文件全部保留，其中 225 个逐字节未变。

---

## 二、新增内容（209 文件 / 91.15 MB）

### 1. 核心：向日葵阶段内生长关键帧（68 文件 / 30.09 MB）

`art/sunflower/growth-keyframes/`

这是本次更新最重要的一项——**每个生长阶段内部再切出 k1/k2 两个关键帧，每帧覆盖 Flourishing / Poised / Resting 三态**。8 阶段 × (k1/k2 × 3 态 + 1 张 growth 图) + 每阶段 build-log.json，另有生成脚本、README、gitignore。

`README.md` 说明：关键帧由该阶段三张姿态画派生，用连续网格形变压缩茎节、缩放器官，保持"一张图、无图层无接缝"。变形参数例如：
- 阶段 05：k1 主花蕾 74%、k2 主花蕾 87%
- 阶段 06：k1 花盘 72–76%、k2 花盘 86–88%
- 阶段 08：k1 成熟花盘 88–90%、k2 成熟花盘 95–96%

**意义**：这正是 12-08《时间叙事设计方法》里 P0「不可逆痕迹」的素材侧落地。之前 8 阶段是离散跳变，现在每阶段内有可连续的日级变化。

### 2. 各阶段独立生命姿态素材（77 文件 / 23.20 MB）

| 目录 | 文件数 | 容量 |
|---|---|---|
| `art/sunflower/living-states-07-08/` | 19 | 10.01 MB |
| `art/sunflower/living-states-05/` | 11 | 6.11 MB |
| `art/sunflower/living-states-04/` | 11 | 3.61 MB |
| `art/sunflower/living-states-03/` | 11 | 2.06 MB |
| `art/sunflower/living-states-02/` | 15 | 1.41 MB |
| `art/sunflower/living-states-01/` | 10 | 0.98 MB |

三态素材从原来集中在 `living-states/` 的通用版本，扩展为**每个生长阶段各有专属姿态画**。

### 3. 成品资源目录（64 文件 / 37.86 MB）

`public/assets/` 新增 64 个 PNG/WebP：
- 8 阶段 × 3 姿态的主图（`sunflower-01-flourishing.png` … `sunflower-08-resting.png`）
- 8 阶段 × 2 关键帧 × 3 姿态（`sunflower-01-k1-flourishing.png` … `sunflower-08-k2-resting.png`）
- 少量 WebP 轻量版（germination / emergence / leaves / stem / bud / seed）
- 其他物种：cosmos、ginkgo、rose 的 cutout / ink WebP
- 一张 `f8f28.png`（2.10 MB）

### 文件类型分布

| 类型 | 数量 |
|---|---|
| .png | 172 |
| .json | 15 |
| .md | 7 |
| .py | 7 |
| 无扩展名（.gitignore 等） | 6 |
| .jpg | 2 |

---

## 三、代码修改（14 文件）

| 文件 | 变化 | 判读 |
|---|---|---|
| `src/petalya/lifecycle.ts` | 3921 → 4505 B | **V1.1 → V1.2**；新增 `growthOf()` / `Growth` 类型（阶段内进度 t）与 `stageDays()` |
| `src/petalya/assets.ts` | 554 → 2567 B | 新增 8 组阶段专属三态素材清单常量 |
| `src/petalya/species.ts` | 13485 → 21031 B | 物种数据扩充（+7.5 KB，最大改动） |
| `src/petalya/screens/Lab.tsx` | 13290 → 15698 B | 实验室界面接入新素材/关键帧 |
| `src/petalya/Scene.tsx` | 10342 → 11023 B | 场景渲染更新 |
| `src/petalya/screens/common.tsx` | 12716 → 13122 B | 公共组件更新 |
| `src/petalya/screens/Share.tsx` | 16418 → 16784 B | 分享页更新 |
| `src/petalya/screens/Spaces.tsx` | 15084 → 15132 B | 空间页更新 |
| `src/petalya/Shell.tsx` | 25762 → 25802 B | 外壳微调 |
| `src/petalya/screens/Plants.tsx` | 23447 → 23510 B | 植物页微调 |
| `package.json` | 586 → 586 B | 同尺寸，内容变化（需另行 diff） |
| `Exhibition.tsx` / `Onboarding.tsx` / `Settings.tsx` | 同尺寸 | 内容微调 |

**关键判断**：代码层与素材层是配套更新——`growthOf()` 提供阶段内连续进度，`assets.ts` 提供对应关键帧素材。这不是零散修改，是一次成体系的 V1.2 升级。

---

## 四、需要注意的两点

### 1. 本地工作区已不含 `assessments/` 与 `.workbuddy/`

本地是**全新导出覆盖**，12-07/12-08 生成的两份评估报告（`independent-expert-assessment-2026-12-07.md`、`time-narrative-design-2026-12-08.md`）以及项目记忆目录已不在工作区顶层。本报告由我依据对话记录重建写入。**如果这些文档对你有用，建议纳入版本管理**，否则下次导出还会丢失。

### 2. 无 >100 MB 文件，可走常规 LFS

- 最大文件：`art/sunflower/review/sunflower-8-stage-structure.png`（5.70 MB）
- `.gitattributes` 已配置 LFS 规则，新增的 172 个 PNG 会自动纳入
- 无需要拆分或特殊处理的大文件

---

## 五、建议的下一步（待确认）

GitHub 上的归档目录目前是 12-07 的旧快照。要让远端与本地一致，可选：

| 方案 | 做法 | 适用 |
|---|---|---|
| **A. 增量更新归档目录**（推荐） | 在 staging 仓库同步本地 448 文件，提交到 `recovery/figma-make-export-2026-12-07/`，生成新 SHA256 清单，commit + push | 保持"原始素材归档"语义，历史可追溯 |
| **B. 新建日期归档** | 新建 `recovery/figma-make-export-2026-12-08/`，保留 12-07 快照不动 | 需要同时保留两个时间点的完整快照 |
| **C. 暂不推送** | 仅保留本地对比结果 | 等 App 代码稳定后再一次性归档 |

本次**未做任何 git add / commit / push**，远端仓库未被修改。
