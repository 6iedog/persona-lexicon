import { readFile, stat } from 'node:fs/promises';
import { flattenOptions } from '../src/data/model.js';

const moduleIds = ['avatar', 'body', 'pose', 'clothing', 'scene', 'style'];
const modules = await Promise.all(moduleIds.map(async id =>
  JSON.parse(await readFile(new URL(`../src/data/${id}.json`, import.meta.url), 'utf8'))));
const publicDirectory = new URL('../public/', import.meta.url);

async function hasImage(path) {
  if (typeof path !== 'string') return false;
  const segments = path.split('/');
  if (!segments.every(segment => /^[\w.-]+$/.test(segment) && segment !== '.' && segment !== '..')) return false;

  try {
    const entry = await stat(new URL(path, publicDirectory));
    return entry.isFile() && entry.size > 0;
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
    throw error;
  }
}

let total = 0;
let missing = 0;
for (const module of modules) {
  const checks = await Promise.all(flattenOptions(module.groups).map(option => hasImage(option.exampleImage)));
  const moduleMissing = checks.filter(present => !present).length;
  total += checks.length;
  missing += moduleMissing;
  console.log(`${module.label}：${checks.length - moduleMissing}/${checks.length} 张示例图`);
}

if (missing || !total) {
    console.error(missing ? `仍有 ${missing} 个选项缺少示例图（仅提示，发布不受阻）。` : '未配置选项，无法检查示例图。');
  process.exitCode = 1;
}
