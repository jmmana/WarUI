// @vitest-environment node
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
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
    const rest = all.filter((c) => !c.isEntry).map((c) => c.code).join('\n');
    expect(rest).toContain('/Type /Catalog');
  });

  it('the import registry loads the Excel reader on first use', async () => {
    const { entry, all } = await bundle(`
import { parseImportTable } from '${here('./import-parsers.ts')}';
globalThis.__parse = parseImportTable;
`);
    expect(entry).not.toContain('The workbook has no sheets.');
    expect(all.map((c) => c.code).join('\n')).toContain('The workbook has no sheets.');
  }, 30_000);

  it('keeps the entry chunk within its byte budget', async () => {
    const { entry } = await bundle(minimal);
    const bytes = Buffer.byteLength(entry);
    // Measured at the time of writing; raise deliberately, never by accident.
    expect(bytes).toBeLessThan(BUDGET_BYTES);
  }, 30_000);
});

// Entry chunk measured at 256,974 bytes minified (PDF writer, Excel reader and wasm excluded).
// xlsx-export (synchronous `exportData`) and the expression engine are still in it.
const BUDGET_BYTES = 280_000;
