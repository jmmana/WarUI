import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      // The Spanish texts are a second entry: without it the bundle registers
      // only English, and every component without its own Spanish stays English.
      entry: {
        warui: fileURLToPath(
          new URL('../../packages/components/dist/index.js', import.meta.url),
        ),
        'locale-es': fileURLToPath(
          new URL('../../packages/components/dist/locales/es.js', import.meta.url),
        ),
      },
      formats: ['es'],
      fileName: (_format, name) =>
        name === 'warui' ? 'warui.mjs' : `warui-${name}.mjs`,
    },
    outDir: fileURLToPath(
      new URL('../../dotnet/src/WarUI.Blazor/wwwroot/', import.meta.url),
    ),
    emptyOutDir: false,
    minify: true,
    rolldownOptions: { output: { chunkFileNames: 'warui-[name].mjs' } },
    license: { fileName: 'warui-licenses.md' },
  },
});
