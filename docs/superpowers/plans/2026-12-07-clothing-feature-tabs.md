# 服装特征分组 Tabs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 让服装一级 Tabs 只展示对应大组的维度内容。

**Architecture:** 服装和其他模块统一使用 PlopUI `TabPanel`。每个面板继续复用现有递归维度渲染和分组级别的折叠细节。

**Tech Stack:** React 19、PlopUI、Vite、Node.js 测试。

**Spec:** `docs/superpowers/specs/2026-12-07-clothing-feature-tabs-design.md`

## Global Constraints

- 使用既有 PlopUI Tabs、TabPanel 和 Disclosure 控件。
- 不改变六个模块的词库数据与提示词组合逻辑。
- 服装分组仍由稳定 ID 关联，不能依赖显示标题。

## Review Focus

- 切换服装组时只显示对应面板；验证组与面板的 ID 一致。
- Tab 切换不重置选项；沿用模块工作区共享选择状态。
- Tab 切换后再返回时保留细节折叠状态。
- 非服装模块原有 Tab 行为不变。
- 递归维度仍只在所属面板中渲染。

### Task 1: 统一服装组 Tabs

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/components/FeatureGroup.jsx`
- Test: `src/feature-tabs.test.js`
- Modify: `docs/project-specification.md`
- Modify: `docs/decisions/2026-11-23-primary-dimensions-tabs.md`
- Create: `docs/decisions/2026-12-07-clothing-feature-tabs.md`
- Modify: `docs/work-orders.md`

**Interfaces:**
- Each feature group ID is the value shared by its `Tab` and `TabPanel`.
- The first dimension is rendered directly; subsequent dimensions continue through `DimensionTree` disclosures.

- [x] **Step 1: Write a regression test** that renders multiple clothing groups under `Tabs` and asserts each tab controls a rendered panel with only its own group content.
- [x] **Step 2: Run the regression test** and verify it fails because clothing groups currently render as disclosures outside the selected panels.
- [x] **Step 3: Render every clothing group through its matching `TabPanel`** by removing the clothing-only non-tab branch from `App.jsx` / `FeatureGroup.jsx`.
- [x] **Step 4: Update product records** to replace the clothing accordion exception with confirmed Tabs behavior; record the superseding decision and work order.
- [x] **Step 5: Run `npm test` and `npm run build`** and verify both pass.
- [x] **Step 6: Run the regression test** and verify only the selected group's content is present.
