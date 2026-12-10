import assert from 'node:assert/strict';
import test from 'node:test';
import libraries from '../src/data/modules.js';
import { createPersonaExtension, createSelectionDraft, getComfyUILocale } from '../web/selector.js';

function setupNode(locale, openSelector) {
  const app = {
    locale,
    extensionManager: { setting: { get: name => name === 'Comfy.Locale' ? app.locale : undefined } },
  };
  const changes = [];
  class ComfyNode {
    id = 1;

    widgets = [{ name: 'option_ids', value: '[]' }, { name: 'language', value: 'en' }];

    graph = {
      getNodeById: id => id === this.id ? this : null,
      beforeChange: () => changes.push(['before', this.serialize()]),
      afterChange: () => changes.push(['after', this.serialize()]),
      canvasAction: action => action({
        emitBeforeChange: () => changes.push(['history-before', this.serialize()]),
        emitAfterChange: () => changes.push(['history-after', this.serialize()]),
      }),
    };

    addWidget(type, name, value, callback, options) {
      const widget = { type, name, value, callback, options };
      this.widgets.push(widget);
      return widget;
    }

    serialize() {
      return {
        widgets_values: this.widgets.filter(widget => widget.serialize !== false).map(widget => widget.value),
      };
    }

    configure(saved) {
      saved.widgets_values.forEach((value, index) => {
        this.widgets[index].value = value;
      });
      this.onConfigure?.(saved);
    }
  }

  createPersonaExtension(app, openSelector).beforeRegisterNodeDef(ComfyNode, { name: 'PersonaLexiconNode' });
  const node = new ComfyNode();
  node.onNodeCreated();
  return { app, changes, node, open: () => node.widgets.find(widget => widget.type === 'button').callback() };
}

test('ComfyUI locale normalization uses the saved frontend setting', () => {
  for (const [locale, expected] of [
    ['zh', 'zh'],
    ['zh-TW', 'zh'],
    ['ZH_cn', 'zh'],
    ['en-US', 'en'],
    ['fr', 'other'],
    [undefined, 'other'],
  ]) {
    const app = {
      extensionManager: { setting: { get: name => name === 'Comfy.Locale' ? locale : undefined } },
    };
    assert.equal(getComfyUILocale(app), expected);
  }
});

test('new nodes default to Chinese only when the frontend locale is Chinese', () => {
  for (const [locale, expected] of [['zh', 'zh'], ['en', 'en'], ['ja', 'en']]) {
    const { node } = setupNode(locale);
    assert.deepEqual(node.serialize(), { widgets_values: ['[]', expected] });
    assert.deepEqual(node.widgets.filter(widget => widget.hidden).map(widget => widget.name), ['option_ids', 'language']);
  }
});

test('opening a restored node keeps its saved language when the frontend locale changes', async () => {
  const { app, node, open } = setupNode('zh', state => {
    assert.deepEqual(state, { optionIds: ['face-oval'], language: 'en', locale: 'zh' });
    return null;
  });
  node.configure({ widgets_values: ['["face-oval"]', 'en'] });
  app.locale = 'zh-TW';

  await open();

  assert.deepEqual(node.serialize(), { widgets_values: ['["face-oval"]', 'en'] });
});

test('applying choices saves only the two Python inputs and notifies graph change history', async () => {
  const { changes, node, open } = setupNode('en', state => {
    const draft = createSelectionDraft(libraries, state);
    draft.toggle('avatar', 'face-oval');
    draft.toggle('body', 'body-build-slim');
    draft.language = 'zh';
    return draft;
  });

  await open();

  const saved = { widgets_values: ['["face-oval","body-build-slim"]', 'zh'] };
  assert.deepEqual(node.serialize(), saved);
  assert.deepEqual(changes, [
    ['history-before', { widgets_values: ['[]', 'en'] }],
    ['before', { widgets_values: ['[]', 'en'] }],
    ['after', saved],
    ['history-after', saved],
  ]);
  const restored = setupNode('en');
  restored.node.configure(saved);
  assert.deepEqual(restored.node.serialize(), saved);
});

test('cancel discards local selector edits', async () => {
  const { changes, node, open } = setupNode('en', state => {
    const draft = createSelectionDraft(libraries, state);
    draft.toggle('avatar', 'face-oval');
    draft.language = 'zh';
    return null;
  });

  await open();

  assert.deepEqual(node.serialize(), { widgets_values: ['[]', 'en'] });
  assert.deepEqual(changes, []);
});

test('applying still works if the attached node is exposed through a new graph reference', async () => {
  const { changes, node, open } = setupNode('en', state => {
    node.graph = { ...node.graph };
    const draft = createSelectionDraft(libraries, state);
    draft.toggle('avatar', 'face-oval');
    return draft;
  });

  await open();

  assert.deepEqual(node.serialize(), { widgets_values: ['["face-oval"]', 'en'] });
  assert.equal(changes.at(-1)[0], 'history-after');
});

test('applying a draft does not affect a replacement with the same node ID', async () => {
  const { changes, node, open } = setupNode('en', state => {
    node.graph.getNodeById = () => ({ id: node.id });
    const draft = createSelectionDraft(libraries, state);
    draft.toggle('avatar', 'face-oval');
    return draft;
  });

  await open();

  assert.deepEqual(node.serialize(), { widgets_values: ['[]', 'en'] });
  assert.deepEqual(changes, []);
});

test('an unreadable saved ID list opens as an empty draft', async () => {
  const { node, open } = setupNode('en', state => {
    assert.deepEqual(state.optionIds, []);
    return null;
  });
  node.configure({ widgets_values: ['{"bad": true}', 'en'] });

  await open();
});

test('restoring a draft omits unknown IDs and unavailable techniques', () => {
  const draft = createSelectionDraft(libraries, {
    optionIds: ['obsolete', 'face-oval', 'face-oval', 'styleTechnique-impasto'], language: 'en',
  });

  assert.deepEqual(draft.optionIds, ['face-oval']);
});

test('a second choice replaces the first choice in the same dimension', () => {
  const draft = createSelectionDraft(libraries, { optionIds: ['face-oval', 'body-build-slim'], language: 'en' });

  draft.toggle('avatar', 'face-square');
  assert.deepEqual(draft.optionIds, ['face-square', 'body-build-slim']);

  draft.toggle('avatar', 'face-square');
  assert.deepEqual(draft.optionIds, ['body-build-slim']);
});

test('changing the art medium clears its selected technique', () => {
  const draft = createSelectionDraft(libraries, {
    optionIds: ['styleTechnique-impasto', 'styleMedium-oil'], language: 'en',
  });
  assert.deepEqual(draft.optionIds, ['styleMedium-oil', 'styleTechnique-impasto']);

  draft.toggle('style', 'styleMedium-watercolor');
  draft.toggle('style', 'styleTechnique-impasto');

  assert.deepEqual(draft.optionIds, ['styleMedium-watercolor']);
  assert.equal(draft.available('style').some(option => option.id === 'styleTechnique-impasto'), false);
});
