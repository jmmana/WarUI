// @vitest-environment node
import { build } from 'esbuild';
import { describe, expect, it } from 'vitest';
import { closeIcon } from './icons/close.js';
import { searchIcon } from './icons/search.js';

const toPath = (relative: string) =>
  decodeURIComponent(new URL(relative, import.meta.url).pathname);
const folder = toPath('.');
const core = toPath('../../../../core/src');

/** Bundles a snippet with code splitting and returns its first load and the rest. */
async function bundle(contents: string) {
  const out = await build({
    stdin: { contents, resolveDir: folder, loader: 'ts' },
    bundle: true,
    minify: true,
    splitting: true,
    format: 'esm',
    write: false,
    metafile: true,
    outdir: 'out',
    alias: { '@warlockcode/warui-core': core },
  });
  const outputs = out.metafile.outputs;
  const first = new Set<string>();
  const queue = Object.keys(outputs).filter((key) =>
    outputs[key]!.entryPoint?.endsWith('<stdin>'),
  );
  for (let file; (file = queue.pop());) {
    if (first.has(file)) continue;
    first.add(file);
    for (const item of outputs[file]!.imports)
      if (item.kind === 'import-statement') queue.push(item.path);
  }
  const text = (path: string) =>
    out.outputFiles.find((file) => file.path.endsWith(path.slice(3)))!.text;
  return {
    firstLoad: [...first].map(text).join(''),
    all: out.outputFiles.map((file) => file.text).join(''),
    inputs: Object.keys(out.metafile.inputs),
  };
}

describe('icon bundle', () => {
  it('keeps every glyph out of the first load of the element', async () => {
    const { firstLoad, all } = await bundle("import './war-icon.js';");
    for (const glyph of [closeIcon, searchIcon]) {
      expect(firstLoad).not.toContain(glyph.path);
      expect(all).toContain(glyph.path);
    }
  });

  it('carries only the imported glyph, with neither Lit nor the element', async () => {
    const { all, inputs } = await bundle(
      "import { closeIcon } from './icons/close.js';\n" +
        "import { renderIconSvg } from './icon-svg.js';\n" +
        'console.log(renderIconSvg(closeIcon));',
    );
    expect(all).toContain(closeIcon.path);
    expect(all).not.toContain(searchIcon.path);
    expect(
      inputs.filter((path) => /node_modules\/.*lit|war-icon/.test(path)),
    ).toEqual([]);
  });
});
