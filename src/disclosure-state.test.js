import assert from 'node:assert/strict';
import test from 'node:test';
import { isDisclosureExpanded } from './disclosure-state.js';

test('collapsible items default to closed and preserve explicit state', () => {
  assert.equal(isDisclosureExpanded({}, 'group-a'), false);
  assert.equal(isDisclosureExpanded({ 'group-a': true }, 'group-a'), true);
  assert.equal(isDisclosureExpanded({ 'group-a': false }, 'group-a'), false);
});
