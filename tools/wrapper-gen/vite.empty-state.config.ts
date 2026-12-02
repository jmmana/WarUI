import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: fileURLToPath(
        new URL(
          '../../packages/components/dist/components/empty-state/war-empty-state.js',
          import.meta.url,
        ),
      ),
      formats: ['es'],
      fileName: () => 'war-empty-state.mjs',
    },
    outDir: fileURLToPath(
      new URL('../../apps/docs/dist/assets/', import.meta.url),
    ),
    emptyOutDir: false,
    minify: true,
    license: { fileName: 'war-empty-state-licenses.md' },
  },
});
