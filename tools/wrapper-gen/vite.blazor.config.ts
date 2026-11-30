import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: fileURLToPath(
        new URL('../../packages/components/dist/index.js', import.meta.url),
      ),
      formats: ['es'],
      fileName: () => 'warui.mjs',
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
