import { afterEach, expect, test, vi } from 'vitest';
import { make, q, qa, record, delay, until } from './pivot-grid-test-kit.js';
import type { WarPivotGrid } from './war-pivot-grid.js';
import {
  createCsv,
  getFileName,
  type WarPivotGridExportRow,
  type WarPivotGridExportTable,
} from './pivot-export.js';
import {
  createPdf,
  computeDateSerial,
  formatPdfText,
  getPlacedSummaryRows,
  createZip,
} from './pivot-export-binary.js';
import {
  chartDataOf,
  runAdapterConformance,
  type WarPivotGridChartAdapter,
} from './pivot-chart.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const text = (b: unknown): string => new TextDecoder().decode(b as Uint8Array);
/** Entries of a stored ZIP by name. */
function unzip(bytes: Uint8Array): Record<string, string> {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out: Record<string, string> = {};
  let p = 0;
  while (p + 4 < bytes.length && dv.getUint32(p, true) === 0x04034b50) {
    const size = dv.getUint32(p + 18, true);
    const n = dv.getUint16(p + 26, true);
    const x = dv.getUint16(p + 28, true);
    const name = text(bytes.slice(p + 30, p + 30 + n));
    out[name] = text(bytes.slice(p + 30 + n + x, p + 30 + n + x + size));
    p += 30 + n + x + size;
  }
  return out;
}
const sheet = async (
  el: WarPivotGrid,
  o: Record<string, unknown> = {},
): Promise<{ xml: string; files: Record<string, string> }> => {
  const r = await el.exportToXlsx({ delivery: 'return', ...o });
  const files = unzip(r.data as Uint8Array);
  return { xml: files['xl/worksheets/sheet1.xml'] ?? '', files };
};
const two = {
  rows: ['region', 'category'],
  columns: [],
  values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
};
const det = (e: Event | undefined): Record<string, unknown> =>
  ((e as CustomEvent | undefined)?.detail ?? {}) as Record<string, unknown>;
const csvLines = (s: string) => s.split(/\r?\n/);

test('F01 CSV export is local, raw and respects subtotals', async () => {
  const create = vi.fn(() => 'blob:x');
  Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() });
  const fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  const el = await make({ ...two, enableCsvExport: true });
  const heads = qa(el, 'thead tr').length;
  const rowsN = qa(el, 'tbody tr[data-li]').length;
  const r = await el.exportToCsv({ valueMode: 'raw' });
  expect(create).toHaveBeenCalled();
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(csvLines(r.data as string)).toHaveLength(heads + rowsN);
  expect(r.data as string).not.toMatch(/[$€]/);
  const without = await el.exportToCsv({ includeSubtotals: false });
  expect(csvLines(without.data as string).length).toBeLessThanOrEqual(
    heads + rowsN,
  );
});

test('F02 export menu is accessible and limited to the listed formats', async () => {
  const el = await make({
    showExportMenu: true,
    exportMenuItems: ['csv', 'json'],
  });
  const opens = record(el, 'war-export-menu-open');
  const btn = q(el, '[data-action="export-menu"]') as HTMLButtonElement;
  expect(btn.getAttribute('aria-haspopup')).toBe('menu');
  expect(btn.getAttribute('aria-expanded')).toBe('false');
  el.openExportMenu();
  await el.updateComplete;
  expect(opens).toHaveLength(1);
  expect(btn.getAttribute('aria-expanded')).toBe('true');
  expect(
    qa(el, '[role="menuitem"]').map((b) => b.getAttribute('data-export')),
  ).toEqual(['csv', 'json']);
  const done = record(el, 'war-after-export');
  (q(el, '[data-export="json"]') as HTMLElement).click();
  await until(() => done.length > 0);
  expect(det(done[0]).format).toBe('json');
  el.openExportMenu();
  await el.updateComplete;
  q(el, '[role="menu"]')?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await el.updateComplete;
  await delay(0);
  expect(q(el, '[role="menu"]')).toBeNull();
  expect(btn.getAttribute('aria-expanded')).toBe('false');
});

test('F03 CSV options: delimiter, line ending, BOM, quoting, header mode, value mode', async () => {
  const el = await make({
    ...two,
    csvOptions: {
      delimiter: ';',
      lineEnding: 'crlf',
      includeBom: true,
      quoteMode: 'all',
      headerMode: 'flattened',
      valueMode: 'formatted',
    },
  });
  const out = (await el.exportToCsv({ delivery: 'return' })).data as string;
  expect(out.charCodeAt(0)).toBe(0xfeff);
  expect(out).toContain('\r\n');
  expect(out).toContain('";"'.slice(1, 2));
  expect(out.replace(/"[^"]*"/g, '')).not.toContain(',');
  const lines = csvLines(out.slice(1));
  expect(lines[0]).toMatch(/^"/);
  const cells = q(el, 'tbody tr[data-li] td')?.textContent?.trim() ?? '';
  expect(out).toContain(cells);
  expect(lines.length).toBe(qa(el, 'tbody tr[data-li]').length + 1);
});

test('F04 scopes: expanded keeps the screen, selection falls back and warns', async () => {
  const el = await make({
    ...two,
    defaultExpandDepth: 0,
    selection: { mode: 'cell' },
  });
  const before = qa(el, 'tbody tr[data-li]').length;
  const warn = record(el, 'war-export-warning');
  const fallback = await el.exportToCsv({
    scope: 'selection',
    delivery: 'return',
  });
  expect(warn).toHaveLength(1);
  expect(fallback.warnings.length).toBe(1);
  const full = await el.exportToCsv({ scope: 'expanded', delivery: 'return' });
  expect(qa(el, 'tbody tr[data-li]').length).toBe(before);
  expect(csvLines(full.data as string).length).toBeGreaterThan(
    csvLines(fallback.data as string).length,
  );
  el.setSelectedRanges([{ r1: 0, c1: 0, r2: 1, c2: 0 }]);
  const sel = await el.exportToCsv({ scope: 'selection', delivery: 'return' });
  expect(sel.rows).toBe(2);
  expect(
    csvLines(sel.data as string)[csvLines(sel.data as string).length - 1],
  ).toMatch(/^[A-Za-z]/);
});

test('F05 XLSX holds numbers, date serials and percent formats in a valid package', async () => {
  const el = await make({
    ...two,
    values: [
      {
        field: 'revenue',
        id: 'revenue',
        aggregate: 'sum',
        format: { style: 'percent', minimumFractionDigits: 1 },
      },
    ],
    xlsxOptions: { sheetName: 'Sales' },
  });
  const { xml, files } = await sheet(el);
  expect(Object.keys(files)).toEqual(
    expect.arrayContaining([
      '[Content_Types].xml',
      'xl/workbook.xml',
      'xl/styles.xml',
    ]),
  );
  expect(files['xl/workbook.xml']).toContain('name="Sales"');
  expect(xml).toMatch(/<c r="B\d+"[^>]*><v>[\d.]+/);
  expect(xml).not.toMatch(/<c r="B\d+"[^>]*t="inlineStr"[^>]*><is><t[^>]*>\d/);
  expect(files['xl/styles.xml']).toContain('0.0%');
  expect(computeDateSerial(new Date(Date.UTC(1970, 0, 1)))).toBe(25569);
  const t: WarPivotGridExportTable = {
    title: 't',
    headers: [['Day', 'v']],
    spans: [],
    labelCols: 1,
    rows: [
      {
        labels: ['2024-03-01'],
        values: [1],
        formatted: ['1'],
        kind: 'value',
        depth: 0,
        path: ['a'],
        valueIdx: [0],
      },
    ],
    formats: ['General'],
    aggregates: ['sum'],
    fieldIds: ['v'],
    rtl: false,
    locale: 'en',
  };
  const { createXlsx } = await import('./pivot-export-binary.js');
  const x = unzip(createXlsx(t, {}).bytes);
  expect(x['xl/worksheets/sheet1.xml']).toContain(
    String(computeDateSerial(new Date(Date.UTC(2024, 2, 1)))),
  );
  expect(x['xl/styles.xml']).toContain('yyyy-mm-dd');
});

test('F06 outline levels, collapsed rows kept hidden, summary position, indentation', async () => {
  const el = await make({ ...two, defaultExpandDepth: 0 });
  el.expandMember(['North'], 'rows');
  await el.updateComplete;
  const { xml } = await sheet(el, { scope: 'expanded' });
  void xml;
  const o = await sheet(el, { scope: 'expanded' });
  const withOutline = async (x: Record<string, unknown>) => {
    el.xlsxOptions = { outline: true, indentLabels: true, ...x };
    return sheet(el, { scope: 'expanded' });
  };
  const kept = await withOutline({ preserveCollapsedState: true });
  expect(kept.xml).toMatch(/outlineLevel="1"/);
  expect(kept.xml).toMatch(/hidden="1"/);
  const shown = await withOutline({ preserveCollapsedState: false });
  expect(shown.xml).not.toMatch(/hidden="1"/);
  expect(kept.files['xl/styles.xml']).toMatch(/indent="1"/);
  expect(o.xml.length).toBeGreaterThan(100);
  const row = (
    kind: 'value' | 'subtotal',
    path: string[],
  ): WarPivotGridExportRow => ({
    labels: path,
    values: [1],
    formatted: ['1'],
    kind,
    depth: path.length - 1,
    path,
    valueIdx: [0],
  });
  const rows = [
    row('value', ['a', 'x']),
    row('value', ['a', 'y']),
    row('subtotal', ['a']),
  ];
  expect(getPlacedSummaryRows(rows, 'above').map((r) => r.kind)).toEqual([
    'subtotal',
    'value',
    'value',
  ]);
  expect(getPlacedSummaryRows(rows, 'below').map((r) => r.kind)).toEqual([
    'value',
    'value',
    'subtotal',
  ]);
});

test('F07 merged headers span their leaves, never overlap, and the freeze pane follows the headers', async () => {
  const el = await make({ rows: ['region'], columns: ['category'] });
  const a = await sheet(el);
  const ranges = [
    ...a.xml.matchAll(/<mergeCell ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"/g),
  ];
  const seen = new Set<string>();
  for (const m of ranges) {
    for (let c = m[1]!.charCodeAt(0); c <= m[3]!.charCodeAt(0); c++)
      for (let r = +m[2]!; r <= +m[4]!; r++) {
        expect(seen.has(`${c}:${r}`)).toBe(false);
        seen.add(`${c}:${r}`);
      }
  }
  const hdr = qa(el, 'thead tr').length;
  expect(a.xml).toContain(`topLeftCell="B${hdr + 1}"`);
  el.xlsxOptions = { mergeHeaders: false };
  const b = await sheet(el);
  expect(b.xml).not.toContain('<mergeCell ');
  el.xlsxOptions = { freezeHeaders: false };
  expect((await sheet(el)).xml).not.toContain('<pane');
});

test('F08 formulas for subtotals with cached values, fallback and hook', async () => {
  const el = await make({
    ...two,
    defaultExpandDepth: -1,
    xlsxOptions: { formulas: true },
  });
  const a = await sheet(el);
  expect(a.xml).toMatch(/<f>SUM\([A-Z]\d+(,[A-Z]\d+)*\)<\/f><v>\d+/);
  el.xlsxOptions = { formulas: true, cacheFormulaResults: false };
  expect((await sheet(el)).xml).toMatch(/<f>[^<]+<\/f><\/c>/);
  el.xlsxOptions = { formulas: true, exportFormula: () => null };
  expect((await sheet(el)).xml).not.toContain('<f>');
  el.xlsxOptions = {
    formulas: true,
    exportFormula: (c) => (c.kind === 'grandTotal' ? 'SUM(B1)' : undefined),
  };
  expect((await sheet(el)).xml).toContain('<f>SUM(B1)</f>');
  el.values = [{ field: 'revenue', id: 'revenue', aggregate: 'distinctCount' }];
  el.xlsxOptions = { formulas: true, formulaFallback: 'value' };
  await el.updateComplete;
  expect((await sheet(el)).xml).not.toContain('<f>');
});

test('F09 native rules, flattened rules, extra sheets and a configuration sheet', async () => {
  const el = await make({
    ...two,
    conditionalRules: [
      { id: 'cs', type: 'colorScale' },
      {
        id: 'ic',
        type: 'iconSet',
        bands: [{ operator: 'gt', value: 5, icon: 'up', label: 'up' }],
      },
    ],
    xlsxOptions: {
      exportConditionalFormats: true,
      includeConfigSheet: true,
      includeSourceData: true,
      additionalSheets: [{ name: 'Notes', rows: [['hello']] }],
    },
  });
  const { xml, files } = await sheet(el);
  expect(xml).toContain('type="colorScale"');
  expect(xml).not.toContain('iconSet');
  const wb = files['xl/workbook.xml'] ?? '';
  expect(wb).toContain('Configuration');
  expect(wb).toContain('Notes');
  expect(files['xl/worksheets/sheet3.xml']).toContain('region');
  expect(el.lastXlsx?.report.flattened).toEqual(['ic']);
  expect(files['xl/worksheets/sheet3.xml'] ?? '').toContain('Exported');
});

test('F10 JSON flat, tree and a state snapshot that round-trips', async () => {
  const el = await make({ ...two, defaultExpandDepth: -1 });
  const flat = (await el.exportToJson({ download: false })).data as {
    cells: {
      rowPath: string[];
      columnPath: unknown[];
      field: string;
      value: unknown;
    }[];
  };
  expect(flat.cells[0]).toEqual(expect.objectContaining({ field: 'revenue' }));
  expect(Array.isArray(flat.cells[0]?.rowPath)).toBe(true);
  const create = vi.fn(() => 'blob:j');
  Object.assign(URL, { createObjectURL: create });
  await el.exportToJson({ download: false });
  expect(create).not.toHaveBeenCalled();
  el.jsonOptions = { shape: 'tree' };
  const tree = (await el.exportToJson({ download: false })).data as {
    rows: { label: string; children: unknown[] }[];
  };
  expect(tree.rows.slice(0, 4).map((r) => r.label)).toEqual([
    'East',
    'North',
    'South',
    'West',
  ]);
  el.jsonOptions = { shape: 'state' };
  const snap = (await el.exportToJson({ download: false })).data;
  const before = JSON.stringify(el.getPivotState());
  el.rows = ['category'];
  await el.updateComplete;
  expect(el.setPivotState(snap)).toBe(true);
  await el.updateComplete;
  expect(JSON.stringify(el.getPivotState())).toBe(before);
});

test('F11 PDF page size, embedded text and font floor with column paging', async () => {
  const el = await make({
    ...two,
    pdfOptions: { pageSize: 'letter', orientation: 'landscape' },
  });
  const r = await el.exportToPdf({ delivery: 'return' });
  const src = formatPdfText(r.data as Uint8Array);
  expect(src.startsWith('%PDF-')).toBe(true);
  expect(src).toContain('/MediaBox [0 0 792 612]');
  expect(src).toContain('North');
  expect(src).not.toContain('/Subtype /Image');
  const wide: WarPivotGridExportTable = {
    title: 'w',
    headers: [['r', ...Array.from({ length: 40 }, (_u, i) => `column ${i}`)]],
    spans: [],
    labelCols: 1,
    rows: [
      {
        labels: ['a'],
        values: Array.from({ length: 40 }, (_u, i) => i),
        formatted: Array.from({ length: 40 }, (_u, i) => String(i * 1000)),
        kind: 'value',
        depth: 0,
        path: ['a'],
        valueIdx: Array<number>(40).fill(0),
      },
    ],
    formats: [],
    aggregates: [],
    fieldIds: [],
    rtl: false,
    locale: 'en',
  };
  const b = createPdf(wide, {
    fitMode: 'fitWidth',
    minFontSize: 7,
    fontSize: 9,
  });
  expect(b.fontSize).toBeGreaterThanOrEqual(7);
  expect(b.columnPages).toBeGreaterThan(1);
});

test('F12 repeated headers, page tokens, page order and kept groups', () => {
  const rows: WarPivotGridExportRow[] = Array.from({ length: 60 }, (_u, i) => ({
    labels: [`g${Math.floor(i / 6)}`, `r${i}`],
    values: [i],
    formatted: [String(i)],
    kind: 'value' as const,
    depth: 1,
    path: [`g${Math.floor(i / 6)}`, `r${i}`],
    valueIdx: [0],
  }));
  const t: WarPivotGridExportTable = {
    title: 'T',
    headers: [['G', 'R', 'Sum']],
    spans: [],
    labelCols: 2,
    rows,
    formats: [],
    aggregates: [],
    fieldIds: [],
    rtl: false,
    locale: 'en',
  };
  const p = createPdf(t, {
    pageSize: 'a4',
    margins: 36,
    fontSize: 40,
    header: '{title} {page}/{pages}',
    footer: 'p{page}',
    repeatColumnHeaders: true,
  });
  expect(p.pages).toBeGreaterThan(2);
  p.pagesText.forEach((page, i) => {
    expect(page).toContain('Sum');
    expect(page).toContain(`T ${i + 1}/${p.pages}`);
  });
  const k = createPdf(t, { fontSize: 40, keepGroupsTogether: true });
  for (const page of k.pagesText) {
    const groups = new Set(page.filter((s) => /^g\d+$/.test(s)));
    for (const g of groups) expect(page.filter((s) => s === g).length).toBe(6);
  }
  const wide: WarPivotGridExportTable = {
    ...t,
    headers: [['G', 'R', ...Array.from({ length: 30 }, (_u, i) => `col${i}`)]],
    rows: rows.map((r) => ({
      ...r,
      values: Array(30).fill(1),
      formatted: Array(30).fill('1,000,000.00'),
      valueIdx: Array(30).fill(0),
    })),
  };
  const a = createPdf(wide, {
    fontSize: 20,
    fitMode: 'actual',
    pageOrder: 'downThenOver',
  });
  const b = createPdf(wide, {
    fontSize: 20,
    fitMode: 'actual',
    pageOrder: 'overThenDown',
  });
  expect(a.pagesText[1]).not.toEqual(b.pagesText[1]);
});

test('F13 print renders everything, breaks at the group level and restores the grid', async () => {
  const print = vi.fn();
  vi.stubGlobal('print', print);
  const data = Array.from({ length: 120 }, (_u, i) => ({
    region: `R${String(i % 12).padStart(2, '0')}`,
    category: `C${i % 7}`,
    revenue: i,
  }));
  const el = await make(
    {
      ...two,
      rowVirtualization: true,
      viewportHeight: 120,
      rowHeight: 24,
      defaultExpandDepth: -1,
    },
    data,
  );
  const virtualRows = qa(el, 'tbody tr[data-li]').length;
  const events: string[] = [];
  for (const n of ['before-print', 'after-print'])
    el.addEventListener(`war-${n}`, () => events.push(n));
  const seen: number[] = [];
  print.mockImplementation(() => seen.push(qa(el, 'tbody tr[data-li]').length));
  await el.print({ pageBreakAtGroupLevel: 0, repeatHeaders: true });
  await el.updateComplete;
  await delay(0);
  expect(print).toHaveBeenCalledTimes(1);
  expect(seen[0]).toBeGreaterThan(virtualRows);
  expect(events).toEqual(['before-print', 'after-print']);
  expect(el.rowVirtualization).toBe(true);
  expect(el.hasAttribute('data-printing')).toBe(false);
  const trunc = record(el, 'war-print-truncated');
  await el.print({ maxRows: 5 });
  expect(det(trunc[0]).shown).toBe(5);
});

test('F14 lifecycle hooks fire in order, cancel stops output, transforms reach the file', async () => {
  const el = await make({ ...two });
  const order: string[] = [];
  for (const n of [
    'before-export',
    'export-header',
    'export-row',
    'export-cell',
    'after-export',
  ])
    el.addEventListener(`war-${n}`, (e) => {
      const last = order[order.length - 1];
      if (last !== n) order.push(n);
      if (n === 'export-cell') det(e).value = 'X';
    });
  const r = await el.exportToCsv({ delivery: 'return' });
  expect(order[0]).toBe('before-export');
  expect(order[order.length - 1]).toBe('after-export');
  expect(order.indexOf('export-header')).toBeLessThan(
    order.indexOf('export-row'),
  );
  expect(r.data as string).toContain('X');
  expect(q(el, 'tbody td')?.textContent).not.toContain('X');
  const el2 = await make({ ...two });
  el2.addEventListener('war-before-export', (e) =>
    (det(e).cancel as () => void)(),
  );
  const after = record(el2, 'war-after-export');
  const c = await el2.exportToCsv({ delivery: 'return' });
  expect(c.cancelled).toBe(true);
  expect(c.data).toBe('');
  expect(after).toHaveLength(0);
  const el3 = await make({ ...two });
  const d = record(el3, 'war-after-export');
  await el3.exportToCsv({ delivery: 'return' });
  expect(det(d[0])).toEqual(
    expect.objectContaining({
      format: 'csv',
      fileName: expect.stringMatching(/\.csv$/) as unknown,
    }),
  );
  expect(typeof det(d[0]).durationMs).toBe('number');
  expect(det(d[0]).blob).toBeInstanceOf(Blob);
});

test('F15 file name templates, results and delivery modes', async () => {
  const day = new Date(Date.UTC(2025, 0, 2));
  expect(
    getFileName(
      'csv',
      {
        fileNameTemplate: '{title}-{date}-{scope}.{format}',
        scope: 'expanded',
        dateFormat: 'yyyyMMdd',
      },
      'Sales',
      day,
    ),
  ).toBe('Sales-20250102-expanded.csv.csv'.replace('.csv.csv', '.csv'));
  const el = await make({ ...two, exportTitle: 'Q1' });
  const create = vi.fn(() => 'blob:z');
  Object.assign(URL, { createObjectURL: create });
  const mimes: Record<string, string> = {
    csv: 'text/csv',
    xlsx: 'spreadsheetml',
    json: 'application/json',
    pdf: 'application/pdf',
  };
  for (const f of ['csv', 'xlsx', 'json', 'pdf'] as const) {
    const r = await el.exportAs(f, { delivery: 'blob' });
    expect(r.data).toBeDefined();
    expect(r.fileName.startsWith('Q1')).toBe(true);
    expect(r.mimeType).toContain(mimes[f]);
  }
  expect(create).not.toHaveBeenCalled();
  const u = await el.exportToCsv({ delivery: 'dataUrl' });
  expect(u.data).toMatch(/^data:text\/csv/);
});

test('F16 progress is monotonic and an abort rejects with AbortError', async () => {
  const data = Array.from({ length: 400 }, (_u, i) => ({
    region: `R${i}`,
    category: 'c',
    revenue: i,
  }));
  const el = await make(
    {
      rows: ['region'],
      columns: [],
      values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
    },
    data,
  );
  const p = record(el, 'war-export-progress');
  await el.exportToCsv({ delivery: 'return', chunkSize: 50, useWorker: true });
  const f = p.map((e) => det(e).fraction as number);
  expect(f[0]).toBe(0);
  expect(f[f.length - 1]).toBe(1);
  expect(f.every((v, i) => i === 0 || v >= (f[i - 1] as number))).toBe(true);
  const ctl = new AbortController();
  const errors = record(el, 'war-export-error');
  const run = el.exportToCsv({
    delivery: 'return',
    chunkSize: 10,
    signal: ctl.signal,
  });
  ctl.abort();
  await expect(run).rejects.toMatchObject({ name: 'AbortError' });
  expect(det(errors[0]).aborted).toBe(true);
});

test('F17 chart data: categories, series, totals and source references', async () => {
  const el = await make({ rows: ['region'], columns: ['category'] });
  const d = el.getChartData();
  expect(d.categories).toEqual(['East', 'North', 'South', 'West']);
  expect(d.series.map((s) => s.name)).toEqual(['Books', 'Games', 'Toys']);
  for (const s of d.series) expect(s.data).toHaveLength(d.categories.length);
  const withTotals = el.getChartData({ includeTotals: true });
  expect(withTotals.series.length).toBeGreaterThan(d.series.length);
  expect(d.series[0]?.points[0]?.source.rowPath).toEqual(['East']);
  const t = el.getChartData({ seriesAxis: 'rows' });
  expect(t.categories).toEqual(['Books', 'Games', 'Toys']);
  expect(
    chartDataOf(
      {
        title: '',
        headers: [],
        spans: [],
        labelCols: 0,
        rows: [],
        formats: [],
        aggregates: [],
        fieldIds: [],
        rtl: false,
        locale: 'en',
      },
      [],
    ).series,
  ).toEqual([]);
});

function fake(
  log: string[] = [],
  name = 'a',
): WarPivotGridChartAdapter & { last: unknown; pick?: (p: never) => void } {
  const a = {
    supportedTypes: ['bar', 'line', 'pie'],
    last: undefined,
    create(d: unknown, t: string) {
      log.push(`${name}:create:${t}`);
      a.last = d;
    },
    update(d: unknown) {
      log.push(`${name}:update`);
      a.last = d;
    },
    setType(t: string) {
      log.push(`${name}:type:${t}`);
    },
    destroy() {
      log.push(`${name}:destroy`);
    },
    onPointSelect(h: (p: never) => void) {
      a.pick = h;
    },
    highlight(p: readonly unknown[]) {
      log.push(`${name}:highlight:${p.length}`);
    },
  } as WarPivotGridChartAdapter & { last: unknown; pick?: (p: never) => void };
  return a;
}

test('F18 live binding debounces, follows expansion, and unbinding leaks nothing', async () => {
  const el = await make({
    ...two,
    defaultExpandDepth: 0,
    selection: { mode: 'cell' },
  });
  const a = fake();
  const h = el.bindChart({ adapter: a, debounceMs: 20, syncSelection: true });
  const before = h.binding.updates;
  el.expandMember(['North'], 'rows');
  el.expandMember(['South'], 'rows');
  await el.updateComplete;
  await delay(60);
  expect(h.binding.updates - before).toBe(1);
  expect((a.last as { categories: string[] }).categories.length).toBe(
    el.getChartData().categories.length,
  );
  expect(el.getChartBindingStats().listeners).toBeGreaterThan(0);
  el.unbindChart();
  expect(el.getChartBindingStats()).toEqual({ bindings: 0, listeners: 0 });
  const count = h.binding.updates;
  el.collapseAll();
  await delay(60);
  expect(h.binding.updates).toBe(count);
});

test('F19 chart type: one event, incompatible types explained, manual choice wins', async () => {
  const el = await make({
    rows: ['region'],
    columns: ['category'],
    showChartTypePicker: true,
    chartTypeOptions: { autoSuggest: true },
  });
  const log: string[] = [];
  el.bindChart({ adapter: fake(log), debounceMs: 0 });
  const changes = record(el, 'war-chart-type-change');
  expect(el.setChartType('line')).toBe(true);
  expect(changes).toHaveLength(1);
  expect(log).toContain('a:type:line');
  const status = el.getChartTypeStatus().find((s) => s.type === 'pie');
  expect(status?.allowed).toBe(false);
  await el.updateComplete;
  const btn = q(el, '[data-chart-type="pie"]') as HTMLButtonElement;
  expect(btn.disabled).toBe(true);
  const id = btn.getAttribute('aria-describedby') ?? '';
  expect(q(el, `#${id}`)?.textContent).toContain('pie');
  expect(el.setChartType('pie')).toBe(false);
  expect(el.getPivotState().chartType).toBe('line');
  el.rows = ['category'];
  el.columns = [];
  await el.updateComplete;
  el.resetChartType();
  expect(el.getPivotState().chartTypeManual).toBe(false);
});

test('F20 adapters: conformance, destroy before create on a switch, isolated errors', async () => {
  expect(runAdapterConformance(() => fake()).passed).toBe(true);
  expect(
    runAdapterConformance(
      () => ({ supportedTypes: [] }) as unknown as WarPivotGridChartAdapter,
    ).passed,
  ).toBe(false);
  const el = await make({ ...two });
  const log: string[] = [];
  const h1 = el.bindChart({ adapter: fake(log, 'one'), debounceMs: 0 });
  h1.dispose();
  el.bindChart({ adapter: fake(log, 'two'), debounceMs: 0 });
  expect(log.indexOf('one:destroy')).toBeLessThan(
    log.indexOf('two:create:bar'),
  );
  const errs = record(el, 'war-chart-error');
  const bad = fake();
  bad.create = () => {
    throw new Error('boom');
  };
  expect(() => el.bindChart({ adapter: bad, debounceMs: 0 })).not.toThrow();
  expect(det(errs[0]).op).toBe('create');
});

test('F21 point click selects one cell or drills; highlight and sync are loop-safe', async () => {
  const el = await make({
    ...two,
    defaultExpandDepth: 0,
    selection: { mode: 'cell' },
  });
  const a = fake();
  const log: string[] = [];
  a.highlight = (p) => {
    log.push(`h${p.length}`);
    a.pick?.(p[0] as never);
  };
  el.bindChart({ adapter: a, debounceMs: 0, syncSelection: true });
  const data = el.getChartData();
  const point = data.series[0]?.points[1];
  const picks = record(el, 'war-chart-point-select');
  a.pick?.(point as never);
  await el.updateComplete;
  expect(picks).toHaveLength(1);
  expect(el.getSelectedRanges()).toHaveLength(1);
  expect(el.getSelectedRanges()[0]?.from.rowPath).toEqual(
    point?.source.rowPath,
  );
  expect(log.length).toBeLessThan(5);
  const hit = el.highlightChartPoints();
  expect(hit.every((p) => p.source.row === point?.source.row)).toBe(true);
  const el2 = await make({ ...two, defaultExpandDepth: 0 });
  const b = fake();
  el2.bindChart({ adapter: b, debounceMs: 0, pointClickAction: 'drill' });
  const n = el2.getChartData().categories.length;
  b.pick?.(el2.getChartData().series[0]?.points[0] as never);
  await el2.updateComplete;
  expect(el2.getChartData().categories.length).toBeGreaterThan(n);
});

test('F22 tagged PDF with alt text and locale, RTL XLSX flag', async () => {
  const el = await make({
    ...two,
    pdfOptions: { tagged: true, chartAltText: 'Revenue by region' },
  });
  const src = formatPdfText(
    (await el.exportToPdf({ delivery: 'return', locale: 'de-DE' }))
      .data as Uint8Array,
  );
  expect(src).toContain('/StructTreeRoot');
  expect(src).toContain('/MarkInfo');
  expect(src).toContain('/S /Table');
  expect(src).toContain('/S /TR');
  expect(src).toContain('/Kind /TH');
  expect(src).toContain('/Kind /TD');
  expect(src).toContain('(Revenue by region)');
  expect(src).toContain('/Lang (de-DE)');
  const rtl = await sheet(el, { rtl: true });
  expect(rtl.xml).toContain('rightToLeft="1"');
  expect((await sheet(el)).xml).not.toContain('rightToLeft');
  expect(
    createCsv(
      {
        title: '',
        headers: [['a']],
        spans: [],
        labelCols: 1,
        rows: [],
        formats: [],
        aggregates: [],
        fieldIds: [],
        rtl: false,
        locale: 'en',
      },
      {},
    ),
  ).toBe('a');
  expect(
    createZip([{ name: 'a', data: new Uint8Array([1]) }]).length,
  ).toBeGreaterThan(30);
});
