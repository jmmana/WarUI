import { readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const outDir = fileURLToPath(
  new URL('../../dotnet/src/WarUI.Blazor/wwwroot/', import.meta.url),
);

/**
 * Removes what an earlier run generated (`warui*.mjs`, the licence file and
 * `assets/`), so no stale chunk ships. `warui-interop.js` is hand-written and
 * stays.
 */
const cleanGenerated = {
  name: 'clean-generated-blazor-assets',
  buildStart() {
    for (const name of readdirSync(outDir))
      if (/^warui.*\.mjs$/.test(name) || name === 'warui-licenses.md')
        rmSync(`${outDir}${name}`);
    rmSync(`${outDir}assets`, { recursive: true, force: true });
  },
};

const library = fileURLToPath(
  new URL('../../packages/components/dist/', import.meta.url),
);

/**
 * Keeps every module of the library: this bundle must register all elements.
 * The package's `sideEffects` list stays short on purpose, so that apps which
 * import one element from the package root do not get the whole library.
 */
const keepEveryElement = {
  name: 'keep-every-element',
  transform(_code: string, id: string) {
    return id.startsWith(library) ? { moduleSideEffects: true } : null;
  },
};

export default defineConfig({
  plugins: [cleanGenerated, keepEveryElement],
  build: {
    lib: {
      // The Spanish texts are a second entry: without it the bundle registers
      // only English, and every component without its own Spanish stays English.
      entry: {
        warui: fileURLToPath(
          new URL('../../packages/components/dist/index.js', import.meta.url),
        ),
        'locale-es': fileURLToPath(
          new URL(
            '../../packages/components/dist/locales/es.js',
            import.meta.url,
          ),
        ),
      },
      formats: ['es'],
      fileName: (_format, name) =>
        name === 'warui' ? 'warui.mjs' : `warui-${name}.mjs`,
    },
    outDir,
    emptyOutDir: false,
    minify: true,
    rolldownOptions: { output: { chunkFileNames: 'warui-[name].mjs' } },
    license: { fileName: 'warui-licenses.md' },
  },
});
