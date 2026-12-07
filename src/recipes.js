import { removeUnavailable } from './composer.js';

const recipeKey = 'persona-atlas.prototype.recipes.v2';
const legacyRecipeKey = 'persona-atlas.prototype.recipe.v1';
const moduleKeys = { avatar: '头像', body: '体形', pose: '姿势', clothing: '服装', style: '画风', scene: '场景' };

function validModules(entries) {
  return Object.values(moduleKeys).every(key => {
    const entry = entries?.[key];
    return Array.isArray(entry?.selectedIds) && entry.selectedIds.every(id => typeof id === 'string')
      && typeof entry.negativeText === 'string'
      && (entry.negativePrompt === undefined || typeof entry.negativePrompt === 'string')
      && (entry.negativePromptLocale === undefined || ['zh', 'en'].includes(entry.negativePromptLocale))
      && (entry.negativePromptVersion === undefined || entry.negativePromptVersion === 2);
  });
}

export function readRecipes() {
  const raw = localStorage.getItem(recipeKey);
  if (raw === null) {
    const legacy = localStorage.getItem(legacyRecipeKey);
    if (legacy === null) return [];
    const modules = JSON.parse(legacy);
    if (!validModules(modules)) throw new Error('Invalid legacy recipe');
    return [{ id: 'legacy', name: '原有配方', createdAt: null, updatedAt: null, modules }];
  }

  const recipes = JSON.parse(raw);
  if (!Array.isArray(recipes) || !recipes.every(recipe => typeof recipe?.id === 'string'
    && typeof recipe.name === 'string' && recipe.name.trim()
    && (recipe.createdAt == null || typeof recipe.createdAt === 'string')
    && (recipe.updatedAt == null || typeof recipe.updatedAt === 'string')
    && validModules(recipe.modules))
    || new Set(recipes.map(recipe => recipe.id)).size !== recipes.length) {
    throw new Error('Invalid recipe collection');
  }
  return recipes;
}

export function writeRecipes(recipes) {
  localStorage.setItem(recipeKey, JSON.stringify(recipes));
}

export function captureRecipe(workspaces, negativePrompts = {}, locale) {
  return Object.fromEntries(Object.entries(moduleKeys).map(([id, key]) => {
    const { selected, negativeText } = workspaces[id];
    return [key, {
      selectedIds: selected,
      negativeText,
      negativePrompt: typeof negativePrompts[id] === 'string' ? negativePrompts[id] : '',
      negativePromptLocale: locale,
      negativePromptVersion: 2,
    }];
  }));
}

export function restoreRecipe(modules, workspaces, recipe) {
  return Object.fromEntries(modules.map(module => {
    const entry = recipe.modules[moduleKeys[module.id]];
    const selectedIds = new Set(entry.selectedIds);
    const byDimension = new Map();
    for (const option of module.options) {
      if (selectedIds.has(option.id)) byDimension.set(option.dimension, option.id);
    }
    const selected = removeUnavailable(module, [...byDimension.values()]);
    return [module.id, {
      ...workspaces[module.id],
      selected,
      negativeText: entry.negativeText,
      negativePrompt: entry.negativePrompt,
      negativePromptLocale: entry.negativePromptLocale,
      negativePromptVersion: entry.negativePromptVersion,
      negativePromptSelectedIds: entry.negativePrompt === undefined ? undefined : [...entry.selectedIds],
    }];
  }));
}
