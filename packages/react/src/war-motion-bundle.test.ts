// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { build as esbuild } from 'esbuild';
import { build } from 'vite';
import { expect, test } from 'vitest';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const ENTRY = 'virtual:entry';

interface Bundle {
  code: string;
  folders: string[];
}

/** The component folders that the bundled modules come from. */
const foldersOf = (modules: string[]): string[] =>
  [
    ...new Set(
      modules.flatMap(
        (id) => /components\/src\/components\/([\w-]+)\//.exec(id)?.[1] ?? [],
      ),
    ),
  ].sort();

/** Bundles one named import with Vite, React left out. */
async function bundle(name: string, from = './index.ts'): Promise<Bundle> {
  const result = await build({
    logLevel: 'silent',
    configFile: false,
    plugins: [
      {
        name: 'entry',
        resolveId: (id) => (id.endsWith(ENTRY) ? `\0${ENTRY}` : undefined),
        load: (id) =>
          id === `\0${ENTRY}`
            ? `export { ${name} } from ${JSON.stringify(at(from))};`
            : undefined,
      },
    ],
    resolve: {
      alias: {
        '@warlockcode/warui/components': at(
          '../../components/src/components',
        ),
        '@warlockcode/warui-themes': at('../../themes/src/index.ts'),
        '@warlockcode/warui-core/i18n/messages': at(
          '../../core/src/i18n/messages',
        ),
        '@warlockcode/warui-core/': at('../../core/src/'),
        '@warlockcode/warui-core': at('../../core/src/index.ts'),
      },
    },
    build: {
      write: false,
      minify: false,
      lib: { entry: ENTRY, formats: ['es'], fileName: 'out' },
      rollupOptions: { external: [/^react($|\/|-dom)/] },
    },
  });
  const chunks = (Array.isArray(result) ? result : [result])
    .flatMap((r) => ('output' in r ? r.output : []))
    .filter((chunk) => chunk.type === 'chunk');
  return {
    code: chunks.map((chunk) => chunk.code).join(''),
    folders: foldersOf(chunks.flatMap((chunk) => chunk.moduleIds)),
  };
}

/**
 * The same with esbuild and code splitting, counting every chunk. esbuild emits
 * a chunk for each `import()` of each module it parses, so only a wrapper's own
 * subpath keeps the other components out.
 */
async function bundleEsbuild(name: string, from: string): Promise<Bundle> {
  const result = await esbuild({
    stdin: {
      contents: `export { ${name} } from ${JSON.stringify(at(from))};`,
      resolveDir: at('.'),
    },
    alias: {
      '@warlockcode/warui': at('../../components/src'),
      '@warlockcode/warui-core': at('../../core/src'),
      '@warlockcode/warui-themes': at('../../themes/src'),
    },
    external: ['react', 'react-dom'],
    bundle: true,
    splitting: true,
    format: 'esm',
    outdir: at('./out'),
    write: false,
    metafile: true,
    logLevel: 'silent',
  });
  return {
    code: result.outputFiles.map((file) => file.text).join(''),
    folders: foldersOf(
      Object.values(result.metafile.outputs).flatMap((output) =>
        Object.keys(output.inputs),
      ),
    ),
  };
}

test.each([
  ['animate', ['NumberFormat', 'linearGradient', 'useSyncExternalStore']],
  ['useReducedMotion', ['NumberFormat', 'linearGradient', 'cubic-bezier']],
  ['WarAnimatedNumber', ['linearGradient']],
  ['WarAnimatedBeam', ['NumberFormat']],
])(
  'importing %s brings no element and no other helper',
  async (name, absent) => {
    const { code } = await bundle(name);
    expect(code).toContain(name);
    for (const text of [...absent, 'customElements', 'LitElement', 'war-grid'])
      expect(code).not.toContain(text);
    expect(code.length).toBeLessThan(20_000);
  },
  60_000,
);

test.each([
  ['WarAnimatedNumber', 'animated-number', ['linearGradient']],
  ['WarAnimatedBeam', 'animated-beam', ['NumberFormat']],
])(
  'esbuild: the %s subpath brings no element and no other helper',
  async (name, subpath, absent) => {
    const { code } = await bundleEsbuild(name, `./entries/${subpath}.ts`);
    expect(code).toContain(name);
    for (const text of [...absent, 'customElements', 'LitElement', 'war-grid'])
      expect(code).not.toContain(text);
    expect(code.length).toBeLessThan(20_000);
  },
  60_000,
);

test('one element wrapper brings only what its element needs, in Vite and esbuild', async () => {
  const element = '../../components/src/components/button/war-button.ts';
  const own = await bundleEsbuild('WarButton', element);
  const subpath = await bundleEsbuild('WarButton', './entries/button.ts');
  expect(subpath.folders).toEqual(own.folders);
  const vite = await bundle('WarButton');
  expect(own.folders).toEqual(expect.arrayContaining(vite.folders));
}, 120_000);
