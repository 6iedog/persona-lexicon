import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('ComfyUI build ships one extension entry, its stylesheet and the six canonical libraries', async () => {
  const web = new URL('../web/dist/', import.meta.url);
  const entry = await readFile(new URL('comfyui_extension.js', web), 'utf8');
  assert.match(entry, /['"]\.\.\/\.\.\/scripts\/app\.js['"]/);
  assert.match(entry, /registerExtension/);
  assert.ok((await readFile(new URL('selector.css', web), 'utf8')).trim());

  for (const moduleId of ['avatar', 'body', 'pose', 'clothing', 'scene', 'style']) {
    const emitted = await readFile(new URL(`data/${moduleId}.json`, web));
    const canonical = await readFile(new URL(`../src/data/${moduleId}.json`, import.meta.url));
    assert.deepEqual(emitted, canonical, moduleId);
  }
});
