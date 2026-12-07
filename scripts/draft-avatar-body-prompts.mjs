import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { flattenOptions } from '../src/data/model.js';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.resolve(scriptDirectory, '../src/data');

for (const moduleId of ['avatar', 'body']) {
  const filePath = path.join(dataDirectory, `${moduleId}.json`);
  const module = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const options = flattenOptions(module.groups);
  const dimensions = options.reduce((result, option) => {
    if (!result.has(option.dimension)) result.set(option.dimension, []);
    result.get(option.dimension).push(option);
    return result;
  }, new Map());

  for (const option of options) {
    option.positive.zh = [option.label, option.description].filter(Boolean).join('，');
    const dimensionOptions = dimensions.get(option.dimension);
    const optionIndex = dimensionOptions.findIndex(candidate => candidate.id === option.id);
    const alternatives = dimensionOptions.length > 8
      ? dimensionOptions.slice(Math.max(0, optionIndex - 2), optionIndex + 3).filter(candidate => candidate.id !== option.id)
      : dimensionOptions.filter(candidate => candidate.id !== option.id);
    option.negative.en = alternatives.map(candidate => candidate.positive.en).filter(Boolean).join(', ');
    option.negative.zh = alternatives.map(candidate => candidate.label).join('、');
  }

  fs.writeFileSync(filePath, `${JSON.stringify(module, null, 2)}\n`);
}
