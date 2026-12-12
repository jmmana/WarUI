// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { describe, expect, it } from 'vitest';

const dir = fileURLToPath(
  new URL(
    '../../../../packages/components/src/components/masonry/',
    import.meta.url,
  ),
);

async function bundle(source: string) {
  const result = await build({
    stdin: { contents: source, resolveDir: dir, loader: 'ts' },
    bundle: true,
    minify: true,
    format: 'esm',
    write: false,
    metafile: true,
    treeShaking: true,
    logLevel: 'silent',
  });
  const inputs = Object.keys(result.metafile.inputs);
  const code = result.outputFiles[0]!.text;
  return { inputs, code, bytes: code.length };
}

describe('MSNRY-A08-F12 tree-shaking', () => {
  it('packing can be imported without the element, Lit, animation or virtualisation', async () => {
    const { inputs, code } = await bundle(
      `import { pack } from './masonry-model.ts'; console.log(pack);`,
    );
    expect(inputs.filter((i) => !i.startsWith('<stdin>'))).toEqual([
      expect.stringMatching(/masonry-model\.ts$/),
    ]);
    expect(code).not.toMatch(/customElements|animate\(|renderWindow/);
  });

  it('the helpers do not pull in the element or Lit either', async () => {
    const { inputs } = await bundle(
      `import { findOverlaps } from './masonry-extras.ts'; console.log(findOverlaps);`,
    );
    expect(
      inputs.some((i) => /node_modules\/lit|war-masonry\.ts/.test(i)),
    ).toBe(false);
  });

  it('unused packing exports are dropped from the bundle', async () => {
    const all = await bundle(
      `import * as m from './masonry-model.ts'; console.log(m);`,
    );
    const one = await bundle(
      `import { seeded } from './masonry-model.ts'; console.log(seeded);`,
    );
    expect(one.bytes).toBeLessThan(all.bytes);
    expect(one.code).not.toContain('Blob');
  });

  it('the element module does bring Lit and registers itself (positive control)', async () => {
    const { inputs, code } = await bundle(
      `import { WarMasonry } from './war-masonry.ts'; console.log(WarMasonry);`,
    );
    expect(inputs.some((i) => i.includes('node_modules'))).toBe(true);
    expect(code).toMatch(/war-masonry/);
  });
});
