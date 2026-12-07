# 服装特殊类别实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在服装页面增加五个特殊服装大组和待用户审阅的候选词库。

**Architecture:** 沿用 `clothing` 模块现有的大组、维度、选项结构；新增五个独立大组和英文大组名称。选项使用稳定 ID，并提供中英文正向与反向提示词，保持 `exampleImage: null`。

**Tech Stack:** React 19、PlopUI、`modules.json`、Vite。

**Spec:** `docs/superpowers/specs/2026-11-23-clothing-special-categories-design.md`

## Global Constraints

- 新增的五个服装大组为“内衣”“COS／角色扮演服装”“NSFW”“成人情趣服装”“奇装异服”。
- 保留现有六个日常服饰大组及其选项。
- 每个新选项使用稳定 ID，并包含正向英文、正向中文、反向英文、反向中文字段及示例图引用。
- 所有新选项示例图暂为空；全站示例图齐全后才公开上线。
- 不新增依赖，不增加生图能力，不混入姿势或行为选项。

## Review Focus

- 新大组出现在应用页面：校验 11 个大组含全部五个新组，英文分组标签均存在。
- 选项归属有效且 ID 唯一：校验每项维度存在、全服装模块选项 ID 无重复。
- 双语提示词完整且图像待补：校验新增项四个提示词字段非空，`exampleImage` 为 `null`。
- 特殊类别保持分明：检查 COS、NSFW、成人情趣与奇装异服的名称和选项无明显跨组误置。
- 既有日常词库不回归：校验现有六组及其原始选项条数不变。

---

### Task 1: 添加五组候选词库

**Files:**
- Modify: `src/data/modules.json`
- Modify: `src/locales.js`

**Interfaces:**
- 新大组 ID：`clothing-underwear-group`、`clothing-cosplay-group`、`clothing-nsfw-group`、`clothing-adult-group`、`clothing-eccentric-group`。
- 维度和选项 ID 使用对应 `clothingUnderwear`、`clothingCosplay`、`clothingNsfw`、`clothingAdult`、`clothingEccentric` 前缀。
- 英文大组名来自 `englishGroups[group.id]`；英文选项名沿用 `optionText()` 的正向提示词显示规则。

- [x] 为每组定义适切的主维度和可折叠细节维度，避免与现有日常衣物的同义重复。
- [x] 添加候选选项：内衣涵盖日常内衣款式和内衣组合；COS 涵盖角色扮演主题与服装类型；NSFW 涵盖皮革、乳胶、束带及配套穿戴服饰；成人情趣服装涵盖情趣内衣、睡衣式及强调性感剪裁的服饰；奇装异服涵盖前卫轮廓、夸张结构和非日常混搭。
- [x] 为新增组和维度填写中文名称，并在 `englishGroups` 添加英文组名；为每项填写中英文正向、反向提示词。
- [x] 保持新选项 `exampleImage: null`，服装模块 `draft: true`，已有六个组和选项不变。

### Task 2: 验证词库并交由用户审阅

**Files:**
- Validate: `src/data/modules.json`
- Validate: `src/locales.js`

- [x] 用 Node 校验服装模块 11 个大组、所有新增组标签、维度归属、唯一选项 ID、四个提示词字段及空示例图，并与原六组数据条数对照。
- [x] 运行 `npm run build`；预期退出码为 0。
- [x] 保持 `WO-003` 为“待确认”，提供本地预览供用户审阅新增分组和选项。
