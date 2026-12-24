import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

type Props = Record<string, unknown>;

const containing = (text: string): unknown => expect.stringContaining(text);

async function mount(props: Props = {}): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    stateOptions: {},
    rowColumns: [{ field: 'id' }, { field: 'name' }],
    data: [
      { id: 1, name: 'b' },
      { id: 2, name: 'c' },
    ],
    ...props,
  });
  document.body.append(element);
  const total = (element.data as unknown[]).length;
  await vi.waitFor(() => expect(element.getExportRowCount()).toBe(total), { timeout: 5000 });
  await element.updateComplete;
  return element;
}

const events = (element: WarDataView, name: string): Record<string, unknown>[] => {
  const seen: Record<string, unknown>[] = [];
  element.addEventListener(`war-${name}`, (event) => seen.push((event as CustomEvent).detail as Record<string, unknown>));
  return seen;
};

/** The parts of a stored ZIP, by name. */
function unzip(bytes: Uint8Array): Record<string, string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset);
  const files: Record<string, string> = {};
  const text = new TextDecoder();
  for (let at = 0; view.getUint32(at, true) === 0x04034b50; ) {
    const size = view.getUint32(at + 18, true);
    const name = view.getUint16(at + 26, true);
    const start = at + 30 + name;
    files[text.decode(bytes.subarray(at + 30, start))] = text.decode(bytes.subarray(start, start + size));
    at = start + size;
  }
  return files;
}

const workbook = async (element: WarDataView, options: Props = {}) =>
  unzip((await element.exportDataAsync({ format: 'xlsx', ...options }))!.bytes!);

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('DATA-A12-F05 JSON export', () => {
  it('writes circular references and BigInt, dates as asked and the view in the metadata', async () => {
    const loop: Props = { at: new Date(0), big: 10n, not: Number.NaN, run: () => 1 };
    loop.self = loop;
    const element = await mount({
      rowColumns: [{ field: 'id' }, { field: 'extra' }, { field: 'team' }],
      data: [{ id: 1, extra: loop, team: 'a' }],
    });
    const warnings = events(element, 'export-warning');
    const out = element.exportData({
      format: 'json',
      groupBy: 'team',
      jsonOptions: { dateFormat: 'epoch', includeMeta: true, shape: 'grouped' },
    } as never)!;
    const body = JSON.parse(out.content) as { meta: Props; data: Record<string, { id: number; extra: Props }[]> };
    expect(body.data.a![0]!.id).toBe(1);
    expect(body.data.a![0]!.extra).toEqual({ at: 0, big: '10', not: null, self: '[Circular]' });
    expect(body.meta).toMatchObject({ count: 1, groupCounts: { a: 1 }, state: { v: 1 } });
    expect(warnings).toEqual([expect.objectContaining({ message: containing('circular') })]);
    expect(element.exportData({ format: 'csv' })!.content).toContain('[Circular]');
  });
});

describe('DATA-A12-F07 column values', () => {
  it('finishes the file when exportValue throws, leaves the cells empty and says it once per column', async () => {
    const boom = () => {
      throw new Error('boom');
    };
    const element = await mount({
      rowColumns: [{ field: 'id', exportValue: boom }, { field: 'name', exportValue: () => Promise.resolve('x') }],
    });
    const warnings = events(element, 'export-warning');
    expect(element.exportData()!.content).toBe('id,name\r\n,\r\n,');
    expect(warnings).toEqual([
      { field: 'id', message: 'boom', rowCount: 2 },
      { field: 'name', message: containing('asynchronous'), rowCount: 2 },
    ]);
    warnings.length = 0;
    await element.exportDataAsync({ chunkSize: 1 });
    expect(warnings.map((detail) => detail.rowCount)).toEqual([2, 2]);
  });
});

describe('DATA-A12-F11 XLSX', () => {
  const data = [
    { id: '007', name: '=1+1', when: new Date(Date.UTC(2024, 0, 1)), team: 'x' },
    { id: '8', name: 'y'.repeat(40000), when: new Date(Date.UTC(1800, 0, 1)), team: 'x' },
  ];
  const rowColumns = [{ field: 'id' }, { field: 'name' }, { field: 'when' }, { field: 'team' }];

  it('cleans the sheet name, types the cells and marks formula-like text', async () => {
    const element = await mount({ data, rowColumns });
    const warnings = events(element, 'export-warning');
    const files = await workbook(element, { xlsxOptions: { sheetName: "'[a]:*?/\\ report of a very long quarter'" } });
    const name = /<sheet name="([^"]*)"/.exec(files['xl/workbook.xml']!)![1]!;
    expect(name.length).toBeLessThanOrEqual(31);
    expect(name).not.toMatch(/[[\]:*?/\\]|^&apos;|'/);
    const sheet = files['xl/worksheets/sheet1.xml']!;
    expect(sheet).toContain('<c r="A2" t="inlineStr"><is><t xml:space="preserve">007</t>');
    expect(sheet).toMatch(/<c r="B2" t="inlineStr" s="2">.*?=1\+1/);
    expect(sheet).toContain('<c r="C2" s="3"><v>45292</v></c>');
    expect(sheet).toContain('1800-01-01T00:00:00.000Z</t>');
    expect(sheet).toContain(`>${'y'.repeat(32767)}</t>`);
    expect(warnings).toEqual([expect.objectContaining({ message: containing('32767') })]);
    expect(files['xl/styles.xml']).toContain('quotePrefix="1"');
    expect(files['xl/styles.xml']).not.toContain('<numFmts count="0"');
  });

  it('keeps the 2.0.0 style with escapeFormulas off', async () => {
    const element = await mount({ data, rowColumns });
    const files = await workbook(element, { xlsxOptions: { escapeFormulas: false } });
    expect(files['xl/worksheets/sheet1.xml']).toContain('<c r="B2" t="inlineStr"><is>');
  });

  it('outlines the groups when asked', async () => {
    const element = await mount({ data, rowColumns });
    const files = await workbook(element, { groupBy: 'team', xlsxOptions: { outlineGroups: true } });
    const sheet = files['xl/worksheets/sheet1.xml']!;
    expect(sheet).toContain('<sheetPr><outlinePr summaryBelow="0"/></sheetPr>');
    expect(sheet).toMatch(/<row r="2"><c r="A2"[^>]*s="1"[^>]*><is><t[^>]*>x \(2\)/);
    expect(sheet).toContain('<row r="3" outlineLevel="1">');
  });
});

describe('DATA-A12-F14 migration', () => {
  const store = (version: number | undefined, keys: unknown) =>
    localStorage.setItem('war-data-view-state:m', JSON.stringify({ version, state: { v: 1, selection: { keys } } }));
  const run = (persistence: Props) =>
    mount({ selectionMode: 'multiple', stateOptions: { persistence: { key: 'm', debounceMs: 0, version: 2, ...persistence } } });

  it.each([
    ['throws', () => { throw new Error('no'); }],
    ['returns nothing', () => undefined],
  ])('falls back to onIncompatible when migrate %s', async (_name, migrate) => {
    const errors: unknown[] = [];
    document.addEventListener('war-persist-error', (event) => errors.push((event as CustomEvent).detail), true);
    store(1, [2]);
    const kept = await run({ migrate, onIncompatible: 'keep-compatible' });
    expect(kept.selectedKeys).toEqual([2]);
    expect(errors).toEqual([expect.objectContaining({ phase: 'migrate' })]);
    document.body.replaceChildren();
    store(1, [2]);
    const reset = await run({ migrate });
    expect(reset.selectedKeys).toEqual([]);
    await vi.waitFor(() => expect(localStorage.getItem('war-data-view-state:m') ?? '').not.toContain('[2]'));
  });

  it('drops the slices that do not fit when it keeps the compatible ones', async () => {
    localStorage.setItem(
      'war-data-view-state:m',
      JSON.stringify({ version: 1, state: { v: 1, sort: 'name', selection: { keys: [2] } } }),
    );
    const element = await run({ onIncompatible: 'keep-compatible' });
    expect(element.selectedKeys).toEqual([2]);
  });
});
