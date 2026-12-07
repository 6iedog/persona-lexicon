# Uniform Disclosure Defaults Implementation Plan

> **For agentic workers:** Execute inline in this session. Steps use checkbox syntax for tracking.

**Goal:** Start every collapsible feature group and detail dimension in the collapsed state.

**Architecture:** Route group and detail disclosure defaults through one small helper that respects per-item user state. Keep the first tab selected and primary dimension visible as they are today.

**Tech Stack:** React 19, Vite, Node test runner.

**Spec:** `docs/decisions/2026-12-06-uniform-disclosure-defaults.md`, `docs/project-specification.md` (`UI-04`, `OQ-05`, `AC-25`).

## Global Constraints

- Use existing PlopUI disclosure and tab components.
- Initial collapse must not clear selections or alter prompt composition.
- Do not add image-generation work or dependencies.

## Review Focus

- An unset disclosure state starts collapsed, while an explicit expanded or collapsed state remains respected.
- Tabbed modules still show their initial first tab and primary dimension.
- Clothing groups start collapsed without affecting selection state.

### Task 1: Centralize disclosure defaults

**Files:**
- Create: `src/disclosure-state.js`
- Test: `src/disclosure-state.test.js`
- Modify: `src/App.jsx`
- Modify: `src/components/FeatureGroup.jsx`
- Modify: `package.json`

- [x] Test unset and explicitly stored disclosure states.
- [x] Use the helper for both large groups and nested dimensions.
- [x] Run `npm test` and `npm run build`.

### Task 2: Synchronize product records

**Files:**
- Create: `docs/decisions/2026-12-06-uniform-disclosure-defaults.md`
- Modify: `docs/project-specification.md`
- Modify: `docs/work-orders.md`

- [x] Update `UI-04`, close `OQ-05`, and add `AC-25`.
- [x] Mark `WO-060` complete with verification evidence.
