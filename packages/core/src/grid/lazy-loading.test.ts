// @vitest-environment node
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { describe, expect, it } from 'vitest';

/**
 * GRID lazy loading: a minimal createGrid entry (sort, filter, edit) must not
 * contain the PDF writer, the Excel reader or the WebAssembly kernels; they
 * load with `await import()` where they are used.
 */
const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

async function bundle(code: string) {
  const dir = mkdtempSync(join(tmpdir(), 'wargrid-lazy-'));
  const file = join(dir, 'entry.ts');
  writeFileSync(file, code);
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    root: dir,
    build: {
      write: false,
      minify: true,
      target: 'es2022',
      lib: { entry: file, formats: ['es'], fileName: 'entry' },
    },
  });
  const outputs = (Array.isArray(result) ? result : [result]).flatMap((r) =>
    'output' in r ? r.output : [],
  );
  const chunks = outputs.filter((o) => o.type === 'chunk');
  const entry = chunks.find((c) => c.isEntry);
  return { entry: entry?.code ?? '', all: chunks };
}

const minimal = `
import { createGrid } from '${here('./create-grid.ts')}';
const grid = createGrid({
  rows: [{ id: 1, name: 'a' }],
  columns: [{ id: 'name', field: 'name', sortable: true }],
});
grid.setSort([{ columnId: 'name', direction: 'asc' }]);
grid.getVisibleRows();
globalThis.__grid = grid;
`;

describe('lazy loading', () => {
  it('a minimal createGrid entry pulls no PDF writer, Excel reader or wasm kernel', async () => {
    const { entry, all } = await bundle(minimal);
    expect(entry).not.toContain('The workbook has no sheets.');
    expect(entry).not.toContain('WebAssembly');
    // They exist as separate chunks, fetched on first use.
    const rest = all
      .filter((c) => !c.isEntry)
      .map((c) => c.code)
      .join('\n');
    expect(rest).toContain('/Type /Catalog');
  });

  it('the import registry loads the Excel reader on first use', async () => {
    const { entry, all } = await bundle(`
import { parseImportTable } from '${here('./import-parsers.ts')}';
globalThis.__parse = parseImportTable;
`);
    expect(entry).not.toContain('The workbook has no sheets.');
    expect(all.map((c) => c.code).join('\n')).toContain(
      'The workbook has no sheets.',
    );
  }, 30_000);

  it('keeps the entry chunk within its byte budget', async () => {
    const { entry } = await bundle(minimal);
    const bytes = Buffer.byteLength(entry);
    // Measured at the time of writing; raise deliberately, never by accident.
    expect(bytes).toBeLessThan(BUDGET_BYTES);
  }, 30_000);
});

describe('<war-grid> bundle', () => {
  it('stays within its budget and leaves the optional writers and engines out', async () => {
    const { all } = await bundle(`
import { defineWarGrid } from '${here('./element.ts')}';
defineWarGrid();
`);
    // What the page downloads before the grid shows: the entry and every
    // chunk it imports statically.
    const byName = new Map(all.map((chunk) => [chunk.fileName, chunk]));
    const initial = new Set<string>();
    const walk = (name: string) => {
      const chunk = byName.get(name);
      if (!chunk || initial.has(name)) return;
      initial.add(name);
      chunk.imports.forEach(walk);
    };
    walk(all.find((chunk) => chunk.isEntry)!.fileName);
    const code = [...initial].map((name) => byName.get(name)!.code).join('\n');
    const bytes = Buffer.byteLength(code);
    const gzip = gzipSync(code).length;
    // Loaded on first use: PDF writer, Excel reader, pivot.
    expect(code).not.toContain('/Type /Catalog');
    expect(code).not.toContain('The workbook has no sheets.');
    expect(all.length).toBeGreaterThan(initial.size);
    expect(bytes).toBeLessThan(ELEMENT_BUDGET_BYTES);
    expect(gzip).toBeLessThan(ELEMENT_BUDGET_GZIP);
    // A budget far above the bundle guards nothing: lower it after a cut.
    expect(gzip).toBeGreaterThan(ELEMENT_BUDGET_GZIP * 0.85);
  }, 60_000);
});

// `<war-grid>` measured here at 516,830 bytes minified, 151,074 gzip (141 kB
// gzip with esbuild) on 2026-12-09. The target is 100 kB gzip.
// What is still loaded up front although most grids never use it (minified):
// the XLSX writer behind the synchronous `api.exportXlsx` (32 kB), the
// expression engine (21 kB), remote rows (9 kB), import and type inference
// (11 kB), print layout (6 kB) in createGrid; and in the element the toolbar,
// side bar and palette (28 kB), pending changes (19 kB), grouping (15 kB),
// tree and detail rows (19 kB), spreadsheet ranges (12 kB), validation (10 kB).
const ELEMENT_BUDGET_BYTES = 540_000;
const ELEMENT_BUDGET_GZIP = 158_000;

// Entry chunk measured at 256,974 bytes minified (PDF writer, Excel reader and wasm excluded).
// xlsx-export (synchronous `exportData`) and the expression engine are still in it.
const BUDGET_BYTES = 280_000;
