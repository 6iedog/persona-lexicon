import { readFile } from 'node:fs/promises';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const libraries = ['avatar', 'body', 'pose', 'clothing', 'scene', 'style'];

const comfyuiConfig = {
  publicDir: false,
  plugins: [{
    name: 'persona-lexicon-comfyui-assets',
    async buildStart() {
      const assets = [
        ['selector.css', './web/selector.css'],
        ...libraries.map(id => [`data/${id}.json`, `./src/data/${id}.json`]),
      ];
      for (const [fileName, path] of assets) {
        this.emitFile({
          type: 'asset',
          fileName,
          source: await readFile(new URL(path, import.meta.url)),
        });
      }
    },
  }],
  build: {
    outDir: 'web/dist',
    lib: {
      entry: 'web/comfyui_extension.js',
      formats: ['es'],
      fileName: () => 'comfyui_extension.js',
    },
    rolldownOptions: {
      external: ['../../scripts/app.js'],
    },
  },
};

export default defineConfig(({ mode }) => mode === 'comfyui' ? comfyuiConfig : {
  base: './',
  plugins: [react()],
});
