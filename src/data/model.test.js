import assert from 'node:assert/strict';
import test from 'node:test';
import modules from './modules.js';
import { flattenDimensions, flattenOptions, labelsById, optionsById } from './model.js';
import { availableOptions, choose, compose, composeNegative, removeUnavailable } from '../composer.js';

test('walks dimensions at any depth and derives labels and options', () => {
  const groups = [{
    id: 'apparel',
    dimensions: [{
      id: 'type',
      label: 'Type',
      options: [{ id: 'type-a', label: 'A' }],
    }, {
      id: 'detail',
      label: 'Detail',
      dimensions: [{
        id: 'material',
        label: 'Material',
        options: [{ id: 'material-a', label: 'B' }],
      }],
    }],
  }];

  assert.deepEqual(flattenDimensions(groups[0].dimensions).map(dimension => dimension.id), ['type', 'material']);
  assert.deepEqual(labelsById(groups), { type: 'Type', material: 'Material' });
  assert.deepEqual(optionsById(groups).type, groups[0].dimensions[0].options);
  assert.deepEqual(flattenOptions(groups).map(option => [option.id, option.dimension]), [
    ['type-a', 'type'],
    ['material-a', 'material'],
  ]);
});

test('stores the module library as nested groups and dimensions', () => {
  for (const module of modules) {
    assert.equal('labels' in module, false, `${module.id} keeps labels beside groups`);
    assert.equal('options' in module, false, `${module.id} keeps options beside groups`);
    assert.ok(module.groups.length > 0);
    for (const group of module.groups) {
      assert.ok(Array.isArray(group.dimensions), `${group.id} owns its dimensions`);
      assert.ok(group.dimensions.length > 0);
    }
    assert.ok(flattenDimensions(module.groups.flatMap(group => group.dimensions)).length > 0);
    assert.ok(flattenOptions(module.groups).length > 0);
  }
});

test('keeps group and dimension identifiers stable and unique', () => {
  for (const module of modules) {
    const groupIds = module.groups.map(group => group.id);
    const dimensionIds = flattenDimensions(module.groups.flatMap(group => group.dimensions)).map(dimension => dimension.id);
    assert.equal(new Set(groupIds).size, groupIds.length, `${module.id} group IDs are unique`);
    assert.equal(new Set(dimensionIds).size, dimensionIds.length, `${module.id} dimension IDs are unique`);
    assert.ok(groupIds.every(id => id && typeof id === 'string'));
    assert.ok(dimensionIds.every(id => id && typeof id === 'string'));
  }
});

test('keeps option identifiers unique and tied to prompt fragments', () => {
  const optionIds = [];
  for (const module of modules) {
    for (const option of flattenOptions(module.groups)) {
      optionIds.push(option.id);
      assert.ok(option.id && typeof option.id === 'string');
      assert.ok(option.positive && typeof option.positive === 'object');
      assert.ok(option.negative && typeof option.negative === 'object');
      assert.ok(Object.hasOwn(option.positive, 'en'));
      assert.ok(Object.hasOwn(option.positive, 'zh'));
      assert.ok(Object.hasOwn(option.negative, 'en'));
      assert.ok(Object.hasOwn(option.negative, 'zh'));
    }
  }
  assert.equal(new Set(optionIds).size, optionIds.length, 'option IDs are unique across modules');
});

test('provides non-empty positive and negative prompt fragments in both languages', () => {
  for (const module of modules) {
    for (const option of flattenOptions(module.groups)) {
      for (const direction of ['positive', 'negative']) {
        for (const language of ['en', 'zh']) {
          assert.equal(typeof option[direction]?.[language], 'string', `${option.id} ${direction}.${language} exists`);
          assert.ok(option[direction][language].trim(), `${option.id} ${direction}.${language} is non-empty`);
        }
      }
    }
  }
});

test('composes avatar prompts without adding a module prefix', () => {
  const avatar = modules.find(module => module.id === 'avatar');
  const face = flattenOptions(avatar.groups).find(option => option.id === 'face-oval');
  const result = compose({
    ...avatar,
    prefix: { en: 'portrait', zh: '人物头像' },
    options: flattenOptions(avatar.groups),
  }, [face.id], 'zh');

  assert.equal(result.positive, face.positive.zh);
  assert.ok(!result.positive.includes('人物头像'));
  assert.ok(!result.positive.includes('portrait'));
});

test('enforces one selection per dimension and removes unavailable dependents', () => {
  const module = {
    options: [
      { id: 'type-a', dimension: 'type' },
      { id: 'type-b', dimension: 'type' },
      { id: 'detail-a', dimension: 'detail', requires: 'type-a' },
    ],
  };

  assert.deepEqual(choose(module, [], 'type-a'), ['type-a']);
  assert.deepEqual(choose(module, ['type-a'], 'type-b'), ['type-b']);
  assert.deepEqual(choose(module, ['type-a', 'detail-a'], 'type-b'), ['type-b']);
  assert.deepEqual(removeUnavailable(module, ['type-b', 'detail-a']), ['type-b']);
});

test('keeps independent style choices while clearing techniques for replaced media', () => {
  const styleData = modules.find(module => module.id === 'style');
  const style = { ...styleData, options: flattenOptions(styleData.groups) };
  let selected = choose(style, [], 'styleMedium-oil');
  selected = choose(style, selected, 'styleTechnique-impasto');
  selected = choose(style, selected, 'stylePalette-analogous');

  selected = choose(style, selected, 'styleMedium-watercolor');
  assert.deepEqual(selected, ['stylePalette-analogous', 'styleMedium-watercolor']);
  assert.deepEqual(availableOptions(style, selected)
    .filter(option => option.dimension === 'styleTechnique')
    .map(option => option.id), ['styleTechnique-wet', 'styleTechnique-dry-paper', 'styleTechnique-granulation']);

  selected = choose(style, selected, 'styleTechnique-wet');
  assert.ok(selected.includes('styleTechnique-wet'));
  selected = removeUnavailable(style, selected.filter(id => id !== 'styleMedium-watercolor'));
  assert.deepEqual(selected, ['stylePalette-analogous']);
  assert.ok(!availableOptions(style, selected).some(option => option.dimension === 'styleTechnique'));
});

test('keeps positive and negative prompt fragments separate', () => {
  const styleData = modules.find(module => module.id === 'style');
  const style = { ...styleData, options: flattenOptions(styleData.groups) };
  const selected = choose(style, [], 'styleMedium-oil');
  const result = compose(style, selected, 'en');

  assert.equal(result.positive, 'oil painting with layered pigments');
  assert.equal(result.negative, 'transparent watercolor wash');
  assert.ok(!result.positive.includes(result.negative));
});

test('deduplicates only identical negative fragments across selected options', () => {
  const module = {
    id: 'test',
    prefix: null,
    options: [
      { id: 'a', dimension: 'one', positive: { en: 'first', zh: '一' }, negative: { en: 'same flaw', zh: '相同缺点' } },
      { id: 'b', dimension: 'two', positive: { en: 'second', zh: '二' }, negative: { en: 'same flaw', zh: '相同缺点' } },
      { id: 'c', dimension: 'three', positive: { en: 'third', zh: '三' }, negative: { en: 'similar flaw', zh: '相似缺点' } },
    ],
  };

  assert.equal(compose(module, ['a', 'b', 'c'], 'en').negative, 'same flaw, similar flaw');
  assert.equal(compose(module, ['a', 'b', 'c'], 'zh').negative, '相同缺点，相似缺点');
});

test('uses a saved negative snapshot only for its original language and selections', () => {
  const workspace = {
    selected: ['styleMedium-oil'],
    negativeText: 'legacy negative text',
    negativePrompt: 'saved automatic negative',
    negativePromptLocale: 'zh',
    negativePromptSelectedIds: ['styleMedium-oil'],
    negativePromptVersion: 2,
  };

  assert.equal(composeNegative('current automatic negative', workspace, 'zh'), 'saved automatic negative\nlegacy negative text');
  assert.equal(composeNegative('localized automatic negative', workspace, 'en'), 'localized automatic negative\nlegacy negative text');
  assert.equal(composeNegative('updated automatic negative', { ...workspace, selected: ['styleMedium-watercolor'] }, 'zh'), 'updated automatic negative\nlegacy negative text');
  assert.equal(composeNegative('deduplicated negative', { ...workspace, negativePromptVersion: undefined }, 'zh'), 'deduplicated negative\nlegacy negative text');
});
