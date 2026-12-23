/**
 * A production bundle must keep the optional code of every public entry. It
 * builds the sources with the `sideEffects` list of package.json, as an app
 * builds the published files.
 */
import { readFileSync } from 'node:fs';
import { matchesGlob } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));
const src = `${root}packages/components/src/`;
const { sideEffects } = JSON.parse(
  readFileSync(`${root}packages/components/package.json`, 'utf8'),
) as { sideEffects: string[] };
const globs = sideEffects.map((glob) =>
  glob.replace('./dist/', src).replace(/\.js$/u, '.ts'),
);
const hasSideEffects = (id: string) =>
  !id.startsWith(src) || globs.some((glob) => matchesGlob(id, glob));

/** The source modules that end up in the bundle of an app's one-line entry. */
async function buildChunks(code: string) {
  const result = await build({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'app-entry',
        resolveId: (id) => (id === 'app-entry' ? '\0app' : null),
        load: (id) => (id === '\0app' ? code : null),
      },
      {
        // Vite reads the list against `dist/`; say the same about the sources,
        // when the file is resolved, as it is for a published package.
        name: 'published-side-effects',
        enforce: 'pre' as const,
        async resolveId(id, importer) {
          const found = await this.resolve(id, importer, { skipSelf: true });
          return (
            found && { ...found, moduleSideEffects: hasSideEffects(found.id) }
          );
        },
      },
    ],
    resolve: {
      alias: {
        '@warlockcode/warui-themes': `${root}packages/themes/src/index.ts`,
        '@warlockcode/warui-core/i18n/messages': `${root}packages/core/src/i18n/messages`,
        '@warlockcode/warui-core/': `${root}packages/core/src/`,
        '@warlockcode/warui-core': `${root}packages/core/src/index.ts`,
      },
    },
    build: {
      write: false,
      rollupOptions: {
        input: 'app-entry',
        // Only our own modules matter here.
        external: (id: string) =>
          id !== 'app-entry' && /^(?!@warlockcode\/)[a-z@]/u.test(id),
      },
    },
  });
  const outputs = [result].flat() as {
    output: { type: string; moduleIds?: string[]; code?: string }[];
  }[];
  return outputs.flatMap((one) => one.output);
}

const listBundled = async (code: string) =>
  (await buildChunks(code)).flatMap((chunk) => chunk.moduleIds ?? []);
const buildCode = async (code: string) =>
  (await buildChunks(code)).map((chunk) => chunk.code ?? '').join('\n');

const named = (name: string, from: string) =>
  `import { ${name} } from '${src}${from}'; window.used = ${name};`;

const CASES = [
  {
    component: 'autocomplete',
    name: 'WarAutocomplete',
    needs: 'autocomplete/autocomplete-feature-async.ts',
  },
  {
    component: 'color-picker',
    name: 'WarColorPicker',
    needs: 'color-picker/war-color-picker-intel.ts',
  },
];

describe('public entries keep their optional code in a production bundle', () => {
  for (const { component, name, needs } of CASES) {
    for (const from of [
      `components/${component}/exports.ts`,
      `components/${component}/full.ts`,
      'index.ts',
    ])
      it(`${name} from ${from}`, { timeout: 120_000 }, async () => {
        const ids = await listBundled(named(name, from));
        expect(ids.some((id) => id.endsWith(needs))).toBe(true);
      });
  }

  it(
    'registers war-autocomplete from the autocomplete entry',
    { timeout: 120_000 },
    async () => {
      const ids = await listBundled(`import '${src}autocomplete.ts';`);
      expect(
        ids.some((id) => id.endsWith('autocomplete/war-autocomplete.ts')),
      ).toBe(true);
      expect(
        ids.some((id) => id.endsWith('autocomplete-feature-async.ts')),
      ).toBe(true);
    },
  );
});

it(
  'keeps war-gauge registered from its own file',
  { timeout: 120_000 },
  async () => {
    const ids = await listBundled(
      `import '${src}components/gauge/war-gauge.ts';`,
    );
    expect(ids.some((id) => id.endsWith('gauge/war-gauge.ts'))).toBe(true);
  },
);

// The component defines the config element only if the bundle keeps that file.
for (const file of [
  'rating/war-rating.ts',
  'resizable-box/features/provider.ts',
])
  it(`keeps war-ui-config for ${file}`, { timeout: 120_000 }, async () => {
    const code = await buildCode(
      `import * as used from '${src}components/${file}'; window.used = used;`,
    );
    expect(code).toMatch(/define\([`'"]war-ui-config/u);
  });

it(
  'keeps the palette importer, which the swatches take by name',
  { timeout: 120_000 },
  async () => {
    const ids = await listBundled(
      `import '${src}components/color-picker/war-color-picker.ts'; import '${src}components/color-picker/full.ts';`,
    );
    expect(ids.some((id) => id.endsWith('color-picker/swatch-import.ts'))).toBe(
      true,
    );
  },
);
