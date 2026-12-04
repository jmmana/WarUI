import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: fileURLToPath(
        new URL(
          '../../packages/components/dist/components/collapse/war-collapse.js',
          import.meta.url,
        ),
      ),
      formats: ['es'],
      fileName: () => 'war-collapse.mjs',
    },
    outDir: fileURLToPath(
      new URL('../../apps/docs/dist/assets/', import.meta.url),
    ),
    emptyOutDir: false,
    minify: true,
    license: { fileName: 'war-collapse-licenses.md' },
  },
});
