# 多人姿势实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在姿势模块的“基础姿态”单选维度中增加多人姿势候选，并移除各模块页面开头的说明标题与描述。

**Architecture:** 沿用现有模块、维度和选项结构；将 12 个多人姿势选项放入现有 `poseBase` 单选维度。移除六模块内容区开头的模块标题和说明，保留其他区块标题及草稿状态。词库保持 `draft: true` 和空示例图引用，供用户确认后再定稿。

**Tech Stack:** React 19、PlopUI、JSON 词库、Vite。

**Spec:** `docs/superpowers/specs/2026-11-22-multi-person-poses-design.md`

## Global Constraints

- 姿势、服装、场景仍是独立模块；提示词不跨模块拼接。
- 每个选择维度最多选择一个选项；不同维度选择可并存。
- 每个选项包含中英文正向、反向提示词字段和示例图引用。
- 首版选项示例图齐全后才公开上线。
- 不新增依赖，不改动其他模块词库或界面样式。

## Review Focus

- 多人姿势与单人基础姿态互斥：验证选择多人姿势后前一个基础姿态被替换。
- 每个候选 ID 唯一且维度有效：检查全姿势模块 ID 唯一、每个选项的维度存在。
- 双语正反向片段齐全：检查 12 个新增候选的四个文本字段均非空。
- 英文选项显示：多人姿势选项从现有英文提示词生成标签。
- 示例图未制作：保持候选图片为 `null`，不得将缺图误报为发布验收通过。

---

### Task 1: 记录多人姿势范围

**Files:**
- Create: `docs/decisions/2026-11-22-multi-person-pose-options.md`
- Modify: `docs/decisions/2026-11-22-multi-person-poses.md` (mark superseded)
- Modify: `docs/project-specification.md`
- Modify: `docs/domain-glossary.md`
- Modify: `docs/work-orders.md`

**Interfaces:**
- 保留现有 `FR-02`、`AC-03` 等稳定编号；新增 `AC-18`。
- 将 `WO-002` 完成标准更新为 5 个大组、17 个维度及 94 个候选选项，最终词条仍等待用户审阅。

- [x] 在现行决策记录说明多人姿势归入“基础姿态”单选维度，以及 12 项是待审候选；标记先前独立维度决策已被取代。
- [x] 在规格中补充互斥规则和验收场景；`OQ-01` 仍等待用户确认姿势词库。
- [x] 在术语表新增“多人姿势选项”定义，界定其描述角色间站位、移动、接触或支撑关系，不描述镜头构图。
- [x] 更新 `WO-002` 的候选数量与当前审阅说明，不把待审候选标为已确认。

### Task 2: 增加多人姿势候选词库

**Files:**
- Modify: `src/data/modules.json`
- Modify: `src/locales.js`

**Interfaces:**
- 维度 ID：沿用 `poseBase`；选项 ID 使用 `poseMultiPerson-<slug>`。
- 多人姿势候选归属 `poseBase`，不建立独立维度或维度标签。

- [x] 在姿势模块中添加 12 项候选：并肩站立、并排坐着、面对面站立、背靠背站立、一前一后站立、牵手同行、挽臂同行、并肩行走、相拥而立、背后拥抱、相互搀扶、多人围成一圈。
- [x] 为每项补充准确简短的中文说明及中英文正向、反向提示词；避免提示词暗示具体地点、服装或镜头构图。
- [x] 保持模块 `draft: true`、所有新增 `exampleImage: null`；英文选项使用对应英文提示词标签。

### Task 3: 验证并交给用户审阅

**Files:**
- Validate: `src/data/modules.json`
- Validate: `src/locales.js`
- Validate: `docs/project-specification.md`
- Validate: `docs/domain-glossary.md`
- Validate: `docs/work-orders.md`

- [x] 用 Node 检查 JSON 可解析、姿势选项 ID 唯一、维度引用有效、新增候选四段提示词完整、维度数为 17、选项数为 94，且多人姿势选项与基础姿态互斥。
- [x] 运行 `npm run build`；构建成功，报告现有大 bundle 体积警告。
- [x] 提醒用户在本地预览的“姿势”模块检查“多人姿势”位置、折叠、单选和双语提示词预览。
- [x] 保持 `WO-002` 为“待确认”，不提前完成词库确认。

## 后续界面调整

用户确认移除六个模块页面内容区开头的模块标题和描述句；提示词预览标题及选项组名称继续显示。用户确认不新增姿势视角选项，场景模块的现有机位角度保持不变。
