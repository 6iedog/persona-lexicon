import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import modules from './data/modules.js';
import { flattenDimensions, flattenOptions } from './data/model.js';

test('renders each clothing group in the TabPanel matching its tab ID', async () => {
  const vite = await createServer({
    configFile: './vite.config.js',
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const [{ default: FeatureGroup }, { Tabs, TabList, Tab }] = await Promise.all([
      vite.ssrLoadModule('/src/components/FeatureGroup.jsx'),
      import('@plop-ui/react'),
    ]);
    const clothing = modules.find(module => module.id === 'clothing');
    const dimensionNodes = flattenDimensions(clothing.groups.flatMap(group => group.dimensions));
    const options = flattenOptions(clothing.groups);
    const dimensions = Object.fromEntries(dimensionNodes.map(dimension => [
      dimension.id,
      { ...dimension, options: options.filter(option => option.dimension === dimension.id) },
    ]));
    const markup = renderToStaticMarkup(React.createElement(
      Tabs,
      { defaultValue: clothing.groups[0].id },
      React.createElement(TabList, { label: clothing.label }, clothing.groups.map(group =>
        React.createElement(Tab, { key: group.id, value: group.id }, group.title),
      )),
      clothing.groups.map(group => React.createElement(FeatureGroup, {
        key: group.id,
        group,
        dimensions,
        locale: 'zh',
        selected: [],
        details: {},
        onChoose() {},
        onToggleDetail() {},
        tabbed: false,
      })),
    ));
    const tabs = [...markup.matchAll(/<button type="button" role="tab" id="([^"]+)"[^>]*aria-controls="([^"]+)"/g)];
    const panels = [...markup.matchAll(/<div role="tabpanel"[^>]*>/g)];

    assert.equal(tabs.length, clothing.groups.length);
    assert.equal(panels.length, clothing.groups.length);
    for (const [index, [, tabId, panelId]] of tabs.entries()) {
      const panelTag = panels[index][0];
      assert.ok(panelTag.includes(`id="${panelId}"`), `${tabId} controls its own panel: ${panelTag}`);
      assert.ok(panelTag.includes(`aria-labelledby="${tabId}"`), `${panelId} points back to its tab`);
      assert.equal(panelTag.includes(' hidden=""'), index !== 0, `${panelId} visibility follows the selected tab`);
    }

    const firstPanelStart = panels[0].index;
    const secondPanelStart = panels[1].index;
    const firstPanelMarkup = markup.slice(firstPanelStart, secondPanelStart);
    const secondPanelEnd = panels[2].index;
    const secondPanelMarkup = markup.slice(secondPanelStart, secondPanelEnd);

    assert.match(firstPanelMarkup, /T 恤/);
    assert.doesNotMatch(firstPanelMarkup, /牛仔裤/);
    assert.match(secondPanelMarkup, /牛仔裤/);
    assert.doesNotMatch(secondPanelMarkup, /T 恤/);
  } finally {
    await vite.close();
  }
});
