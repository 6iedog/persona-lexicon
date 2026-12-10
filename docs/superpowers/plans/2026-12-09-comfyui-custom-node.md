# ComfyUI 词库选择节点 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship an installable ComfyUI custom node that browses the six Persona Atlas libraries and outputs generated positive and negative prompts.

**Architecture:** A Python ComfyUI node reads the existing six JSON libraries, validates stable option IDs, and calculates two STRING outputs. A ComfyUI frontend extension provides a modal selector and stores selected IDs plus prompt language in serialized node state; a browser-tested lookup of ComfyUI locale initializes new nodes only.

**Tech Stack:** Python ComfyUI custom-node API, ComfyUI frontend extension API, existing JSON libraries, JavaScript frontend tests, Python unit tests, Vite asset build.

**Spec:** `docs/superpowers/specs/2026-12-08-comfyui-custom-node-design.md`

## Global Constraints

- Use the six JSON module files as the sole vocabulary source; do not create a separately maintained option catalog.
- Persist stable option IDs and prompt language in workflow node state, not generated text or localized labels.
- New-node language defaults to Chinese for Chinese ComfyUI locale, English for English locale, and English for other locales; existing nodes retain their saved language.
- Selection is single-choice per dimension and must honor option requirements; invalid or unavailable IDs are ignored safely.
- The node exposes separate positive and negative STRING outputs; empty selection returns empty strings.
- Positive module fragments use commas and modules use newlines; negative fragments are deduplicated only when exactly identical.
- Do not embed the React website or change existing product selection rules.

## Review Focus

- Locale is not yet available when a node is constructed: test deferred locale initialization and ensure persisted language is not overwritten.
- A workflow contains unknown or obsolete option IDs: test safe filtering and deterministic outputs.
- A dependent option is saved without its required option: test that it is removed before composing either output.
- A language switch or workflow reload occurs with selections present: test prompt language changes while selection IDs remain intact.
- A library JSON file contains nested dimensions: test complete recursive lookup and same-dimension replacement across every depth.

---

## File Structure

- Create `__init__.py` for the installable custom-node package exports and `nodes.py` for ComfyUI node schema, validation boundary, and outputs.
- Create `prompt_composer.py` for recursive library indexing, dependency filtering, and prompt composition; keep it importable without ComfyUI for unit tests.
- Create `web/comfyui_extension.js` for node registration, locale-aware initialization, state serialization hooks, and modal launch.
- Create `web/selector.js` and `web/selector.css` for the six-module hierarchy browser and accessible selection controls.
- Create `tests/test_prompt_composer.py` and `tests/test_nodes.py` for Python behavior; create `tests/comfyui-extension.test.js` for frontend state and locale behavior.
- Modify `package.json` test/build scripts and Vite configuration only as needed to test and emit the extension assets.
- Modify `README.md` with ComfyUI install, supported ComfyUI/frontend versions, node usage, and limitations after the supported API baseline is verified.
- Update `docs/work-orders.md` and `WO-064` with final verification and compatibility details when complete.

### Task 1: Python vocabulary and prompt composer

**Files:**
- Create: `prompt_composer.py`
- Create: `tests/test_prompt_composer.py`
- Read: `src/data/avatar.json`, `src/data/body.json`, `src/data/pose.json`, `src/data/clothing.json`, `src/data/scene.json`, `src/data/style.json`

**Interfaces:**
- Produces: `load_libraries(root: Path) -> list[dict]`, `normalize_selection(libraries: list[dict], option_ids: list[str]) -> list[str]`, and `compose_prompts(libraries: list[dict], option_ids: list[str], language: str) -> tuple[str, str]`.
- `language` accepts only `zh` or `en`; normalize unsupported values to `en`.

- [ ] **Step 1: Write failing tests** for recursive lookup, one option per dimension, unavailable dependent options, unknown IDs, language-specific text, fixed module order, comma/newline separators, exact negative deduplication, and empty selections.
- [ ] **Step 2: Run the Python tests and verify expected failures** because the composer module does not exist.
- [ ] **Step 3: Implement the three composer interfaces** by reading module JSON at runtime, recursively indexing dimensions/options, validating option dependencies, and composing outputs from selected option fragments.
- [ ] **Step 4: Run `python -m unittest discover -s tests -p "test_prompt_composer.py" -v`** and verify every composer case passes.

### Task 2: ComfyUI node contract and output tests

**Files:**
- Create: `__init__.py`
- Create: `nodes.py`
- Create: `tests/test_nodes.py`
- Consume: Task 1 `load_libraries`, `normalize_selection`, and `compose_prompts`.

**Interfaces:**
- Produces: `PersonaLexiconNode.INPUT_TYPES()`, `RETURN_TYPES = ("STRING", "STRING")`, `RETURN_NAMES = ("positive", "negative")`, `FUNCTION = "compose"`, `CATEGORY`, and `compose(option_ids, language) -> tuple[str, str]`.
- Expose the node using `NODE_CLASS_MAPPINGS` and `NODE_DISPLAY_NAME_MAPPINGS` from `__init__.py`.

- [ ] **Step 1: Write failing tests** for node metadata/output count, valid selection outputs, empty selection outputs, and malformed node input handling.
- [ ] **Step 2: Run the node tests and verify expected failures** because the node classes do not exist.
- [ ] **Step 3: Implement the node schema and output function** using Task 1; keep runtime dependencies limited to ComfyUI/Python standard library.
- [ ] **Step 4: Run `python -m unittest discover -s tests -p "test_nodes.py" -v`** and verify node contract and safety cases pass.

### Task 3: ComfyUI frontend selector and persisted node state

**Files:**
- Create: `web/comfyui_extension.js`
- Create: `web/selector.js`
- Create: `web/selector.css`
- Create: `tests/comfyui-extension.test.js`
- Read: six existing JSON module files via the configured asset build.

**Interfaces:**
- Node state keys: `persona_option_ids` (JSON string array) and `persona_prompt_language` (`zh` or `en`); both are hidden serializable widget values consumed by `nodes.py`.
- Extension registers a button on the Persona Atlas node and opens a modal; `getComfyUILocale()` returns normalized `zh`, `en`, or `other` from the verified ComfyUI frontend locale API.
- New nodes initialize language once from `getComfyUILocale()`; loaded nodes keep serialized state.

- [ ] **Step 1: Verify the supported ComfyUI frontend extension API and locale source** against official current documentation/source; record tested minimum/maximum versions in README and the work order. The current frontend exposes the saved locale through `app.extensionManager.setting.get('Comfy.Locale')`; confirm availability in the selected minimum supported version before using it.
- [ ] **Step 2: Write failing frontend tests** for locale mapping, persisted-language precedence, selections round-tripping through widget state, invalid IDs being omitted, and choosing a second option in the same dimension replacing the first.
- [ ] **Step 3: Run the frontend tests and verify expected failures** before implementing extension behavior.
- [ ] **Step 4: Implement locale initialization and workflow state hooks** using the verified extension API; ensure locale changes do not reset existing nodes.
- [ ] **Step 5: Implement the modal selector** with module navigation, recursive groups/dimensions, selected state, dependency availability, keyboard-accessible controls, apply/cancel behavior, and language switching.
- [ ] **Step 6: Run the frontend tests** and verify modal interactions plus state restore cases pass.

### Task 4: Extension asset packaging and installation docs

**Files:**
- Modify: `package.json`
- Modify: `vite.config.js`
- Modify: `README.md`
- Consume: Tasks 1–3 interfaces and extension assets.

- [ ] **Step 1: Add a packaging test** verifying the generated ComfyUI web extension entry and module vocabulary assets exist at the expected `web/` paths.
- [ ] **Step 2: Run the packaging test and verify it fails** before configuring the build output.
- [ ] **Step 3: Configure Vite to emit the extension bundle and six JSON assets** into the ComfyUI `web/` directory while keeping the existing website build intact.
- [ ] **Step 4: Document installation and usage** including custom_nodes placement, restart, node search name, modal operation, output connections, supported versions, and locale fallback behavior.
- [ ] **Step 5: Run all Python tests, JavaScript tests, `npm test`, and `npm run build`**; verify website and extension artifacts both build successfully.

### Task 5: End-to-end compatibility and handoff

**Files:**
- Modify: `README.md` if integration findings require corrections.
- Modify: `docs/work-orders.md` to close `WO-064` only after all criteria pass.

- [ ] **Step 1: Install the plugin in a supported ComfyUI instance** and verify node discovery, browser locale default, modal selection, outputs connected to downstream text inputs, workflow save/reload, and manual language override.
- [ ] **Step 2: Test a Chinese and an English ComfyUI locale**; verify new-node defaults map appropriately and already saved node language remains unchanged.
- [ ] **Step 3: Test invalid/obsolete option IDs and dependency mismatch**; verify execution succeeds and outputs exclude invalid selections.
- [ ] **Step 4: Record actual supported ComfyUI versions and test evidence** in README and `WO-064`; leave the work order open if a supported runtime is unavailable.
