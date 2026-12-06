// @vitest-environment node
import { afterEach, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { runExportAdapterContract } from './export-adapter-contract.js';
import {
  createMarkdownExportAdapter,
  getExportAdapters,
  registerExportAdapter,
  unregisterExportAdapter,
  type ExportAdapter,
  type ExportAdapterContext,
  type ExportModelRow,
} from './export-adapters.js';

const data = [
  { id: 1, region: 'N', name: '=SUM(A1)', amount: 10.5, when: new Date('2024-01-02T00:00:00Z') },
  { id: 2, region: 'N', name: 'b|c', amount: 4, when: new Date('2024-02-02T00:00:00Z') },
  { id: 3, region: 'S', name: 'Gamma', amount: 1, when: new Date('2024-03-02T00:00:00Z') },
];
const make = (extra: object = {}) =>
  createGrid({
    rows: data,
    getRowId: ({ id }) => id,
    batching: 'sync',
    grouping: { groupBy: ['region'], defaultExpanded: true },
    columns: [
      { id: 'region', field: 'region', header: 'Region', groupable: true },
      { id: 'name', field: 'name', header: 'Name' },
      { id: 'amount', field: 'amount', header: 'Amount', aggregate: 'sum', exportWidth: 9, exportNumberFormat: '0.0' },
      { id: 'when', field: 'when', header: 'Date', exportType: 'date' },
    ],
    ...extra,
  });

const added: string[] = [];
function add<S>(adapter: ExportAdapter<S>, replace = false) {
  registerExportAdapter(adapter, { replace });
  added.push(adapter.id);
}
afterEach(() => {
  for (const id of added.splice(0)) unregisterExportAdapter(id);
});

interface Seen {
  context?: ExportAdapterContext;
  rows: ExportModelRow[];
}
function spy(
  id: string,
  extra: Partial<ExportAdapter<Seen>> = {},
): ExportAdapter<Seen> & { seen: Seen } {
  const seen: Seen = { rows: [] };
  return {
    id,
    label: id,
    extension: 'txt',
    mimeType: 'text/plain',
    binary: false,
    begin: (context) => {
      seen.context = context;
      seen.rows = [];
      return seen;
    },
    writeRows: (state, rows) => {
      state.rows.push(...rows);
    },
    end: (state) => `rows=${state.rows.length}`,
    seen,
    ...extra,
  };
}

it('lists built-ins and rejects duplicates unless replace is set', () => {
  expect(getExportAdapters().map(({ id }) => id)).toEqual(
    expect.arrayContaining(['csv', 'json', 'xlsx']),
  );
  expect(() => registerExportAdapter(spy('csv'))).toThrow(/already registered/u);
  add(spy('dup'));
  expect(() => registerExportAdapter(spy('dup'))).toThrow(/already registered/u);
  expect(() => add(spy('dup'), true)).not.toThrow();
  expect(unregisterExportAdapter('dup')).toBe(true);
  expect(unregisterExportAdapter('dup')).toBe(false);
  expect(() => registerExportAdapter({ ...spy('bad id'), id: 'bad id' })).toThrow(TypeError);
});

it('rejects an unknown format with exportError', async () => {
  const grid = make();
  const errors: unknown[] = [];
  grid.on('exportError', (event) => errors.push(event));
  await expect(grid.runExport({ format: 'nope', output: 'string' })).rejects.toThrow(
    /Unknown export format "nope"/u,
  );
  expect(errors).toHaveLength(1);
});

it('hands adapters a normalized model, never grid rows', async () => {
  const adapter = spy('model', { capabilities: { groupedHeaders: true, totals: true } });
  add(adapter);
  await make().runExport({
    format: 'model',
    output: 'string',
    valueMode: 'formatted',
    groupTotals: true,
    grandTotal: true,
    headerGroups: [{ label: 'G', children: ['region', 'name'] }],
    title: 'T',
    model: { pdf: 1 },
  } as never);
  const context = adapter.seen.context!;
  expect(context.columns.map(({ id }) => id)).toEqual(['region', 'name', 'amount', 'when']);
  expect(context.columns[2]).toMatchObject({ type: 'number', align: 'end', width: 9, numberFormat: '0.0' });
  expect(context.columns[3]).toMatchObject({ type: 'date', align: 'end' });
  expect(context.columns[1]).toMatchObject({ type: 'string', align: 'start' });
  expect(context.direction).toBe('ltr');
  expect(context.title).toBe('T');
  expect(context.fileName).toBe('export.txt');
  expect(context.options).toMatchObject({ format: 'model' });
  expect(context.header?.rows).toHaveLength(2);
  const kinds = adapter.seen.rows.map(({ kind }) => kind);
  expect(kinds).toContain('group');
  expect(kinds).toContain('subtotal');
  expect(kinds.at(-1)).toBe('total');
  const leafRow = adapter.seen.rows.find(({ kind }) => kind === 'leaf')!;
  expect(leafRow.rowId).toBe(1);
  expect(leafRow.values).toHaveLength(4);
  expect(leafRow.text.every((cell) => typeof cell === 'string')).toBe(true);
  for (const row of adapter.seen.rows)
    for (const cell of row.values) expect(typeof cell).not.toBe('function');
});

it('warns and degrades for unsupported capabilities', async () => {
  const adapter = spy('plain');
  add(adapter);
  const result = await make().runExport({
    format: 'plain',
    output: 'callback',
    onChunk: () => undefined,
    groupTotals: true,
    grandTotal: true,
    headerGroups: [{ label: 'G', children: ['region', 'name'] }],
    allowFormulaColumns: ['name'],
    xlsx: { totalsAsFormulas: true },
  });
  expect(result.warnings.map(({ code }) => code)).toEqual(
    expect.arrayContaining([
      'unsupported-header-groups',
      'unsupported-totals',
      'unsupported-formulas',
      'unsupported-streaming',
    ]),
  );
  expect(adapter.seen.context!.header?.rows).toHaveLength(1);
  expect(adapter.seen.context!.header?.mode).toBe('flatten');
  expect(adapter.seen.rows.every(({ kind }) => kind === 'leaf')).toBe(true);
});

it('keeps merged headers and totals when the adapter declares support', async () => {
  const adapter = spy('full', {
    capabilities: { groupedHeaders: true, totals: true, formulas: true, streaming: true },
  });
  add(adapter);
  const result = await make().runExport({
    format: 'full',
    output: 'callback',
    onChunk: () => undefined,
    grandTotal: true,
    headerGroups: [{ label: 'G', children: ['region', 'name'] }],
  });
  expect(result.warnings).toEqual([]);
  expect(adapter.seen.context!.header?.merges.length).toBeGreaterThan(0);
  expect(adapter.seen.rows.at(-1)?.kind).toBe('total');
});

it('sanitizes strings only when the adapter opts in', async () => {
  const off = spy('raw');
  const on = spy('safe', { capabilities: { sanitizeFormulas: true } });
  add(off);
  add(on);
  await make().runExport({ format: 'raw', output: 'string', rowGroups: 'flatten' });
  await make().runExport({ format: 'safe', output: 'string', rowGroups: 'flatten' });
  const find = (seen: Seen) => seen.rows.find(({ kind }) => kind === 'leaf')!.values;
  expect(find(off.seen)).toContain('=SUM(A1)');
  expect(find(on.seen)).toContain("'=SUM(A1)");
});

it('works with every output target and the lifecycle events', async () => {
  add(createMarkdownExportAdapter());
  const grid = make();
  const events: string[] = [];
  for (const name of ['exportStart', 'exportProgress', 'exportComplete'] as const)
    grid.on(name, () => events.push(name));
  const text = await grid.runExport({ format: 'markdown', output: 'string' });
  expect(text.mimeType).toBe('text/markdown;charset=utf-8');
  expect(text.fileName).toBe('export.md');
  expect(text.text).toContain('| Region | Name | Amount | Date |');
  const blob = await grid.runExport({ format: 'markdown', output: 'blob' });
  expect(await blob.blob!.text()).toBe(text.text);
  const chunks: (string | Uint8Array)[] = [];
  await grid.runExport({ format: 'markdown', output: 'callback', onChunk: (c) => void chunks.push(c) });
  expect(chunks.join('')).toBe(text.text);
  await grid.runExport({ format: 'markdown', output: 'download', fileName: 'wiki' });
  expect(events.filter((name) => name === 'exportStart').length).toBeGreaterThanOrEqual(4);
  expect(events).toContain('exportComplete');
  expect(events).toContain('exportProgress');
});

it('lets listeners cancel and abort adapter exports', async () => {
  add(spy('cancel'));
  const grid = make();
  grid.on('exportStart', (event) => event.preventDefault());
  await expect(grid.runExport({ format: 'cancel', output: 'string' })).rejects.toMatchObject({
    name: 'ExportCancelledError',
  });
  const controller = new AbortController();
  controller.abort();
  await expect(
    make().runExport({ format: 'cancel', output: 'string', signal: controller.signal }),
  ).rejects.toMatchObject({ name: 'AbortError' });
});

it('reports a throwing adapter as exportError with reason failed', async () => {
  add(
    spy('boom', {
      writeRows: async () => {
        await Promise.resolve();
        throw new Error('write failed');
      },
    }),
  );
  const grid = make();
  const errors: { reason: string; format: string }[] = [];
  grid.on('exportError', (event) => {
    if ('reason' in event) errors.push(event);
  });
  let completed = false;
  grid.on('exportComplete', () => (completed = true));
  await expect(grid.runExport({ format: 'boom', output: 'string' })).rejects.toThrow('write failed');
  expect(errors).toEqual([expect.objectContaining({ reason: 'failed', format: 'boom' })]);
  expect(completed).toBe(false);
});

it('supports async adapters and binary output', async () => {
  add(
    spy('bin', {
      binary: true,
      mimeType: 'application/x-bin',
      extension: 'bin',
      begin: () => Promise.resolve({ rows: [] }),
      end: () => Promise.resolve(new Uint8Array([1, 2, 3])),
    }),
  );
  const result = await make().runExport({ format: 'bin', output: 'blob' });
  expect(result.mimeType).toBe('application/x-bin');
  expect(result.blob!.size).toBe(3);
  expect(result.fileName).toBe('export.bin');
  await expect(make().runExport({ format: 'bin', output: 'string' })).rejects.toThrow(
    /"string" output is not available for the binary "bin" format/u,
  );
});

it('replaces a built-in format and restores the native writer afterwards', async () => {
  const original = getExportAdapters().find(({ id }) => id === 'csv')!;
  const native = (await make().runExport({ format: 'csv', output: 'string' })).text;
  expect(native).toContain('Region,Name');
  try {
    registerExportAdapter(spy('csv', { label: 'Custom CSV' }), { replace: true });
    expect((await make().runExport({ format: 'csv', output: 'string' })).text).toMatch(/^rows=/u);
    unregisterExportAdapter('csv');
    await expect(make().runExport({ format: 'csv', output: 'string' })).rejects.toThrow(/Unknown/u);
  } finally {
    registerExportAdapter(original, { replace: true });
  }
  expect((await make().runExport({ format: 'csv', output: 'string' })).text).toBe(native);
});

it('keeps the synchronous exportData for built-ins', () => {
  const file = make().exportData({ format: 'csv', download: false });
  expect(file.text).toContain('Region');
});

for (const id of ['csv', 'json']) {
  it(`built-in ${id} adapter satisfies the contract`, async () => {
    const adapter = getExportAdapters().find((entry) => entry.id === id)!;
    const results = await runExportAdapterContract(adapter);
    expect(results.filter(({ ok }) => !ok)).toEqual([]);
  });
}

it('markdown adapter satisfies the contract and writes a valid table', async () => {
  const adapter = createMarkdownExportAdapter();
  expect((await runExportAdapterContract(adapter)).filter(({ ok }) => !ok)).toEqual([]);
  add(adapter);
  const { text } = await make().runExport({
    format: 'markdown',
    output: 'string',
    rowGroups: 'flatten',
  });
  const lines = text!.trim().split('\n');
  expect(lines[1]).toMatch(/^\| :--- \| :--- \| ---: \| ---: \|$/u);
  expect(lines.every((line) => (line.match(/(?<!\\)\|/gu) ?? []).length === 5)).toBe(true);
  expect(text).toContain('b\\|c');
});

it('the contract reports a faulty adapter', async () => {
  const bad = spy('bad', { end: () => 42 as never });
  const results = await runExportAdapterContract(bad);
  expect(results.some(({ ok }) => !ok)).toBe(true);
});
