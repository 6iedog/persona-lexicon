import assert from 'node:assert/strict';
import test from 'node:test';
import modules from './data/modules.js';
import { flattenOptions } from './data/model.js';
import { captureRecipe, readRecipes, restoreRecipe, writeRecipes } from './recipes.js';

test('captures selected options, custom negative text, and generated negative prompts', () => {
  const result = captureRecipe({
    avatar: { selected: ['face-oval'], negativeText: 'custom avatar', groups: {}, details: {} },
    body: { selected: [], negativeText: '', groups: {}, details: {} },
    pose: { selected: [], negativeText: '', groups: {}, details: {} },
    clothing: { selected: [], negativeText: '', groups: {}, details: {} },
    style: { selected: [], negativeText: '', groups: {}, details: {} },
    scene: { selected: [], negativeText: '', groups: {}, details: {} },
  }, { avatar: 'generated avatar negative' }, 'zh');

  assert.deepEqual(Object.values(result)[0], {
    selectedIds: ['face-oval'],
    negativeText: 'custom avatar',
    negativePrompt: 'generated avatar negative',
    negativePromptLocale: 'zh',
    negativePromptVersion: 2,
  });
});

test('restores module selections and negative text from a stored recipe', () => {
  const storage = new Map();
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
  } });

  try {
    const modulesWithOptions = modules.map(module => ({
      ...module,
      options: flattenOptions(module.groups),
    }));
    const workspaces = Object.fromEntries(modulesWithOptions.map(module => [module.id, {
      selected: module.id === 'style' ? ['styleMedium-oil', 'styleTechnique-impasto'] : [module.options[0].id],
      negativeText: `custom ${module.id}`,
      groups: {},
      details: {},
    }]));
    const saved = {
      id: 'recipe-1',
      name: '恢复测试',
      createdAt: '2026-12-03T00:00:00.000Z',
      updatedAt: '2026-12-03T00:00:00.000Z',
      modules: captureRecipe(workspaces, { style: 'generated style negative' }, 'zh'),
    };

    writeRecipes([saved]);
    const [loaded] = readRecipes();
    const emptyWorkspaces = Object.fromEntries(modulesWithOptions.map(module => [module.id, {
      selected: [], negativeText: '', groups: {}, details: {},
    }]));
    const restored = restoreRecipe(modulesWithOptions, emptyWorkspaces, loaded);

    for (const module of modulesWithOptions) {
      assert.deepEqual(restored[module.id].selected, workspaces[module.id].selected, `${module.id} selections restore`);
      assert.equal(restored[module.id].negativeText, workspaces[module.id].negativeText, `${module.id} negative text restores`);
    }
    assert.equal(loaded.modules['画风'].negativePrompt, 'generated style negative');
    assert.equal(restored.style.negativePrompt, 'generated style negative', 'saved automatic negative prompt restores');
    assert.equal(restored.style.negativePromptLocale, 'zh', 'saved automatic negative prompt language restores');
    assert.equal(restored.style.negativePromptVersion, 2, 'saved automatic negative prompt composition version restores');
    assert.deepEqual(restored.style.negativePromptSelectedIds, workspaces.style.selected);

    const legacy = structuredClone(saved);
    for (const entry of Object.values(legacy.modules)) {
      delete entry.negativePrompt;
      delete entry.negativePromptLocale;
      delete entry.negativePromptVersion;
    }
    writeRecipes([legacy]);
    const [legacyLoaded] = readRecipes();
    const legacyRestored = restoreRecipe(modulesWithOptions, emptyWorkspaces, legacyLoaded);
    assert.equal(legacyRestored.style.negativeText, workspaces.style.negativeText, 'legacy negative text remains available');
    assert.equal(legacyRestored.style.negativePrompt, undefined, 'legacy recipes without snapshots remain readable');
  } finally {
    if (originalStorage === undefined) delete globalThis.localStorage;
    else Object.defineProperty(globalThis, 'localStorage', originalStorage);
  }
});
