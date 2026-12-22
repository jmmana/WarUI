// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { expect, test } from 'vitest';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const ENTRY = 'virtual:entry';

/** Bundles one named import of the React package, React left out. */
async function bundle(name: string): Promise<string> {
  const result = await build({
    logLevel: 'silent',
    configFile: false,
    plugins: [
      {
        name: 'entry',
        resolveId: (id) => (id.endsWith(ENTRY) ? `\0${ENTRY}` : undefined),
        load: (id) =>
          id === `\0${ENTRY}`
            ? `export { ${name} } from ${JSON.stringify(at('./index.ts'))};`
            : undefined,
      },
    ],
    resolve: {
      alias: {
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
  return (Array.isArray(result) ? result : [result])
    .flatMap((r) => ('output' in r ? r.output : []))
    .map((chunk) => (chunk.type === 'chunk' ? chunk.code : ''))
    .join('');
}

test.each([
  ['animate', ['NumberFormat', 'linearGradient', 'useSyncExternalStore']],
  ['useReducedMotion', ['NumberFormat', 'linearGradient', 'cubic-bezier']],
  ['WarAnimatedNumber', ['linearGradient']],
  ['WarAnimatedBeam', ['NumberFormat']],
])(
  'importing %s brings no element and no other helper',
  async (name, absent) => {
    const code = await bundle(name);
    expect(code).toContain(name);
    for (const text of [...absent, 'customElements', 'LitElement', 'war-grid'])
      expect(code).not.toContain(text);
    expect(code.length).toBeLessThan(20_000);
  },
  60_000,
);
