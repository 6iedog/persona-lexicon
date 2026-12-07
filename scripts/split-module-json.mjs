import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const source = new URL('../src/data/modules.json', import.meta.url);
const modules = JSON.parse(await readFile(source, 'utf8'));
const destination = new URL('../src/data/', import.meta.url);

await mkdir(destination, { recursive: true });
for (const module of modules) {
  await writeFile(new URL(`${module.id}.json`, destination), `${JSON.stringify(module, null, 2)}\n`);
}
await rm(source);
