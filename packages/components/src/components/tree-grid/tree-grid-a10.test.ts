/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
import { afterEach, expect, test, vi } from 'vitest';
import {
  treeDelay,
  treeMake as make,
  treeRecord as record,
} from './tree-grid-test-kit.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { treeCsvParse, treeUnzip } from './tree-io-core.js';

type G = WarTreeGrid;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const data = () => [
  {
    id: 'a',
    name: 'Alpha',
    qty: 1,
    children: [
      {
        id: 'a1',
        name: 'A, "one"',
        qty: 2,
        children: [{ id: 'a1x', name: 'Deep', qty: 3 }],
      },
      { id: 'a2', name: 'Alpha two', qty: 4 },
    ],
  },
  {
    id: 'b',
    name: 'Beta',
    qty: 5,
    children: [{ id: 'b1', name: '=cmd()', qty: 6 }],
  },
  { id: 'c', name: 'Gamma', qty: 7 },
];
const cols = [
  { field: 'name', header: 'Name' },
  { field: 'qty', header: 'Qty', type: 'number' },
];
const grid = (props: Record<string, unknown> = {}, d: unknown = data()) =>
  make({ columns: cols, ...props }, d);
const csv = async (el: G, o: Record<string, unknown> = {}) =>
  (await el.exportCsv({ download: false, ...o })) as string;
const lines = (t: string) => t.split('\n');
const idsOf = (el: G, scope: any, o: any = {}) =>
  el.getExportRows(scope, o).map((r) => r.id);

test('TREE-A10-F01 exportCsv writes a header and every row depth first', async () => {
  const el = await grid();
  const done = record(el, 'war-export-complete');
  const text = await csv(el);
  const rows = treeCsvParse(text);
  expect(rows[0]).toEqual(['Name', 'Qty']);
  expect(rows.length).toBe(1 + 7);
  expect(rows[2]).toEqual(['  A, "one"', '2']);
  expect(done.length).toBe(1);
  expect(done[0]!.detail.rowCount).toBe(7);
  expect(done[0]!.detail.byteSize).toBeGreaterThan(10);
  expect((await csv(el, { includeHeader: false })).split('\n').length).toBe(7);
  const click = vi.fn();
  vi.stubGlobal('URL', {
    createObjectURL: () => 'blob:x',
    revokeObjectURL() {},
  });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(click);
  await el.exportCsv({ fileName: 'people' });
  expect(click).toHaveBeenCalledOnce();
  expect(el.io.lastResult!.fileName).toBe('people.csv');
  expect((await el.export('csv', { download: false })).fileName ?? '').toBe(
    'export.csv',
  );
  const empty = await make({ columns: cols }, []);
  expect(await csv(empty)).toBe('Name,Qty');
  expect(await csv(empty, { includeHeader: false })).toBe('');
  const noHeader = await make({ columns: [{ field: 'name' }] }, [
    { id: 'x', name: null },
  ]);
  expect(lines(await csv(noHeader))).toEqual(['name', '']);
});

test('TREE-A10-F02 csv format options and validation', async () => {
  const el = await grid();
  const semi = await csv(el, { csv: { delimiter: ';' } });
  expect(lines(semi)[2]).toBe('"  A, ""one""";2');
  const crlf = await csv(el, { csv: { lineEnding: 'crlf', includeBom: true } });
  expect(crlf.charCodeAt(0)).toBe(0xfeff);
  expect(crlf.split('\r\n').length).toBe(8);
  const all = await csv(el, { csv: { quoteAll: true } });
  expect(lines(all)[0]).toBe('"Name","Qty"');
  const nl = await make({ columns: cols }, [
    { id: 'n', name: 'a\nb', qty: null },
  ]);
  expect(await csv(nl, { csv: { quoteAll: true } })).toBe(
    '"Name","Qty"\n"a\nb",""',
  );
  const tab = await make({ columns: cols }, [
    { id: 't', name: 'x\ty', qty: 1 },
  ]);
  expect((await csv(tab, { csv: { delimiter: '\t' } })).split('\n')[1]).toBe(
    '"x\ty"\t1',
  );
  const errs = record(el, 'war-export-error');
  await expect(csv(el, { csv: { delimiter: ';;' } })).rejects.toMatchObject({
    code: 'invalid-option',
  });
  await expect(csv(el, { csv: { delimiter: '"' } })).rejects.toMatchObject({
    code: 'invalid-option',
  });
  expect(errs.length).toBe(2);
});

test('TREE-A10-F03 export scopes', async () => {
  const el = await grid({ defaultExpandDepth: 0, selectionMode: 'multiple' });
  expect(idsOf(el, 'all')).toEqual(['a', 'a1', 'a1x', 'a2', 'b', 'b1', 'c']);
  expect(idsOf(el, 'visible')).toEqual(['a', 'b', 'c']);
  expect(el.getRows().filter((r) => r.kind === 'node').length).toBe(3);
  el.setFilterModel({
    version: 1,
    columns: { name: { type: 'text', operator: 'contains', value: 'Deep' } },
  });
  await el.updateComplete;
  expect(idsOf(el, 'filtered')).toEqual(['a', 'a1', 'a1x']);
  el.clearFilters();
  await el.updateComplete;
  expect(idsOf(el, 'selected')).toEqual([]);
  const errs = record(el, 'war-export-error');
  await expect(csv(el, { scope: 'selected' })).rejects.toMatchObject({
    code: 'empty-selection',
  });
  expect(errs[0]!.detail.code).toBe('empty-selection');
  el.setSelection(['a1x', 'b1']);
  expect(idsOf(el, 'selected')).toEqual(['a1x', 'b1']);
  expect(idsOf(el, 'selected', { includeAncestorsOfSelected: true })).toEqual([
    'a',
    'a1',
    'a1x',
    'b',
    'b1',
  ]);
  el.setSelection(['a', 'a1']);
  expect(
    idsOf(el, 'selected', {
      includeDescendantsOfSelected: true,
      includeAncestorsOfSelected: true,
    }),
  ).toEqual(['a', 'a1', 'a1x', 'a2']);
  const out = await csv(el, { scope: 'selected' });
  expect(lines(out).length).toBe(3);
});

test('TREE-A10-F04 hierarchy modes', async () => {
  const el = await grid();
  const indent = lines(
    await csv(el, { hierarchyMode: 'indent', indentString: '--' }),
  );
  expect(indent[3]).toBe('----Deep,3');
  const level = treeCsvParse(await csv(el, { hierarchyMode: 'level' }));
  expect(level[0]).toEqual(['Level', 'Name', 'Qty']);
  expect(level[3]![0]).toBe('2');
  const pid = treeCsvParse(await csv(el, { hierarchyMode: 'parentId' }));
  expect(pid[0]).toEqual(['ID', 'Parent ID', 'Name', 'Qty']);
  expect(pid[1]!.slice(0, 2)).toEqual(['a', '']);
  expect(pid[3]!.slice(0, 2)).toEqual(['a1x', 'a1']);
  const path = treeCsvParse(
    await csv(el, { hierarchyMode: 'path', pathSeparator: '/' }),
  );
  expect(path[2]![0]).toBe('Alpha/A, "one"');
  const slashed = await make({ columns: cols }, [
    {
      id: 'p',
      name: 'x/y',
      qty: 1,
      children: [{ id: 'q', name: 'z', qty: 2 }],
    },
  ]);
  expect(
    treeCsvParse(await csv(slashed, { hierarchyMode: 'path' }))[2]![0],
  ).toBe('x\\/y/z');
  const both = treeCsvParse(
    await csv(el, { hierarchyMode: ['level', 'parentId'] }),
  );
  expect(both[0]).toEqual(['Level', 'ID', 'Parent ID', 'Name', 'Qty']);
  const none = treeCsvParse(await csv(el, { hierarchyMode: 'none' }));
  expect(none[3]![0]).toBe('Deep');
  // round trip through the importer
  const text = await csv(el, { hierarchyMode: 'parentId' });
  const fresh = await make({ columns: cols }, []);
  const rep = await fresh.importCsv(text, { hierarchyMode: 'parentId' });
  expect(rep.inserted).toBe(7);
  expect(fresh.getNodeById('a1x')!.parent!.id).toBe('a1');
  const hidden = await grid({
    columns: [{ field: 'name', hidden: true }, { field: 'qty' }],
  });
  expect(
    treeCsvParse(
      await csv(hidden, {
        includeHiddenColumns: true,
        hierarchyMode: 'indent',
      }),
    )[3]![0],
  ).toBe('    Deep');
});

test('TREE-A10-F05 column selection, headers and formatting', async () => {
  const el = await grid({
    columns: [
      { field: 'name', header: 'Name', exportHeader: 'Label' },
      { field: 'qty', header: 'Qty', format: (v: unknown) => `#${String(v)}` },
      { field: 'secret', exportable: false },
      { field: 'id', hidden: true },
    ],
  });
  const raw = treeCsvParse(await csv(el));
  expect(raw[0]).toEqual(['Label', 'Qty']);
  expect(raw[1]![1]).toBe('1');
  const fmt = treeCsvParse(await csv(el, { valueMode: 'formatted' }));
  expect(fmt[1]![1]).toBe('#1');
  const hid = treeCsvParse(await csv(el, { includeHiddenColumns: true }));
  expect(hid[0]).toEqual(['Label', 'Qty', 'id']);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const list = treeCsvParse(
    await csv(el, { columns: ['qty', 'nope', 'secret', 'name'] }),
  );
  expect(list[0]).toEqual(['Qty', 'Label']);
  expect(warn).toHaveBeenCalled();
  const withFormatter = await grid({
    columns: [
      {
        field: 'qty',
        header: 'Qty',
        format: () => 'F',
        exportFormatter: (v: number) => v * 10,
      },
      {
        field: 'name',
        header: 'N',
        exportFormatter: () => {
          throw new Error('bad');
        },
      },
    ],
  });
  const errs = record(withFormatter, 'war-export-error');
  const t = treeCsvParse(await csv(withFormatter, { valueMode: 'formatted' }));
  expect(t[1]).toEqual(['10', '']);
  expect(errs.length).toBe(7);
  expect(errs[0]!.detail).toMatchObject({
    code: 'formatter-error',
    rowId: 'a',
    columnId: 'name',
  });
});

test('TREE-A10-F06 formula injection protection', async () => {
  const items = [
    { id: '1', name: '=1+1', qty: -5 },
    { id: '2', name: ' =x', qty: 1 },
    { id: '3', name: '-5', qty: 1 },
    { id: '4', name: '＝full', qty: 1 },
    { id: '5', name: '@', qty: 1 },
    { id: '6', name: 'safe', qty: 1 },
  ];
  const el = await make({ columns: cols }, items);
  const seen = record(el, 'war-value-sanitized');
  const rows = treeCsvParse(await csv(el));
  expect(rows.slice(1).map((r) => r[0])).toEqual([
    "'=1+1",
    "' =x",
    "'-5",
    "'＝full",
    "'@",
    'safe',
  ]);
  expect(rows[1]![1]).toBe('-5');
  expect(seen.length).toBe(5);
  expect(seen[0]!.detail).toMatchObject({ rowId: '1', field: 'name' });
  const off = treeCsvParse(await csv(el, { sanitizeFormulas: false }));
  expect(off[1]![0]).toBe('=1+1');
  const pre = treeCsvParse(
    await csv(el, { sanitizePrefix: '_', sanitizeExemptColumns: [] }),
  );
  expect(pre[1]![0]).toBe('_=1+1');
  const ex = treeCsvParse(await csv(el, { sanitizeExemptColumns: ['name'] }));
  expect(ex[1]![0]).toBe('=1+1');
  const x = await el.exportExcel({ download: false });
  const xml = treeUnzip(new Uint8Array(await x.arrayBuffer()))[
    'xl/worksheets/sheet1.xml'
  ]!;
  expect(xml).toContain('<t xml:space="preserve">=1+1</t>');
  expect(xml).not.toContain('<f>');
});

test('TREE-A10-F07 json export nested and flat', async () => {
  const el = await grid({ defaultExpandDepth: 0 });
  const nested = JSON.parse(
    (await el.exportJson({ download: false })) as string,
  );
  expect(nested.length).toBe(3);
  expect(nested[0].children[0].children[0]).toEqual({
    id: 'a1x',
    name: 'Deep',
    qty: 3,
  });
  expect('children' in nested[2]).toBe(false);
  const keep = JSON.parse(
    (await el.exportJson({
      download: false,
      keepEmptyChildren: true,
    })) as string,
  );
  expect(keep[2].children).toEqual([]);
  const vis = JSON.parse(
    (await el.exportJson({ download: false, scope: 'visible' })) as string,
  );
  expect(vis.length).toBe(3);
  expect('children' in vis[0]).toBe(false);
  const flat = JSON.parse(
    (await el.exportJson({
      download: false,
      jsonShape: 'flat',
      includeRowMeta: true,
    })) as string,
  );
  expect(flat[1]).toMatchObject({
    id: 'a1',
    parentId: 'a',
    _meta: { level: 1, expanded: false, selected: false },
  });
  const dated = await make({ columns: [{ field: 'd' }, { field: 'big' }] }, [
    { id: 'x', d: new Date('2020-01-02T03:04:05Z'), big: 10n },
  ]);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const out = JSON.parse(
    (await dated.exportJson({ download: false })) as string,
  );
  expect(out[0]).toMatchObject({ d: '2020-01-02T03:04:05.000Z', big: '10' });
  expect(dated.io.lastWarnings.join()).toContain('BigInt');
  void warn;
  const circ: any = { id: 'c', o: {} };
  circ.o.self = circ.o;
  const bad = await make({ columns: [{ field: 'o', hidden: true }] }, [circ]);
  await expect(
    bad.exportJson({ download: false, includeHiddenColumns: true }),
  ).rejects.toMatchObject({
    code: 'circular-reference',
  });
  const col = await make(
    { columns: [{ field: 'children' }, { field: 'name' }] },
    data(),
  );
  const r = JSON.parse(
    (await col.exportJson({ download: false, childrenKey: 'kids' })) as string,
  );
  expect(r[0].kids.length).toBe(2);
});

test('TREE-A10-F08 excel export is a valid typed package', async () => {
  const el = await make(
    {
      columns: [
        { field: 'name', header: 'Name' },
        { field: 'qty', type: 'number', header: 'Qty' },
        { field: 'when' },
        { field: 'ok' },
      ],
    },
    [
      {
        id: 'a',
        name: 'A & <B>',
        qty: 1.5,
        when: new Date('2024-03-05T00:00:00Z'),
        ok: true,
      },
      {
        id: 'b',
        name: 'old',
        qty: Number.NaN,
        when: new Date('1850-01-01T00:00:00Z'),
        ok: false,
      },
    ],
  );
  const blob = await el.exportExcel({
    download: false,
    sheetName: 'Bad/Name:[x]*?' + 'z'.repeat(40),
  });
  expect(blob.type).toContain('spreadsheetml.sheet');
  const files = treeUnzip(new Uint8Array(await blob.arrayBuffer()));
  expect(Object.keys(files)).toEqual(
    expect.arrayContaining([
      '[Content_Types].xml',
      'xl/workbook.xml',
      'xl/worksheets/sheet1.xml',
      'xl/styles.xml',
    ]),
  );
  for (const x of Object.values(files)) {
    const doc = new DOMParser().parseFromString(x, 'application/xml');
    expect(doc.querySelector('parsererror')).toBeNull();
  }
  const sheet = files['xl/worksheets/sheet1.xml']!;
  expect(sheet).toContain('A &amp; &lt;B&gt;');
  expect(sheet).toContain('<c r="B2"><v>1.5</v></c>');
  expect(sheet).toMatch(/<c r="C2" s="\d+"><v>45356<\/v><\/c>/);
  expect(sheet).toContain('t="b"><v>1</v>');
  expect(sheet).toContain('1850-01-01T00:00:00.000Z');
  expect(sheet).not.toContain('<c r="B3"');
  const name = /sheet name="([^"]*)"/.exec(files['xl/workbook.xml']!)![1]!;
  expect(name.length).toBe(31);
  expect(name).not.toMatch(/[/:*?[\]]/);
  const long = await make({ columns: [{ field: 'name' }] }, [
    { id: 'x', name: 'y'.repeat(40000) },
  ]);
  await long.exportExcel({ download: false });
  expect(long.io.lastWarnings.join()).toContain('truncated');
  const limit = await make({ columns: [{ field: 'name' }] }, [
    { id: 'x', name: 'y' },
  ]);
  vi.spyOn(limit.io, 'getExportRows').mockReturnValue(
    new Array(1048576).fill(0).map((_, i) => ({
      id: String(i),
      node: limit.getNodeById('x')!,
      level: 0,
      parentId: null,
    })),
  );
  await expect(limit.exportExcel({ download: false })).rejects.toMatchObject({
    code: 'row-limit',
  });
});

test('TREE-A10-F09 excel outline levels', async () => {
  const el = await grid({ defaultExpandDepth: 1, selectionMode: 'multiple' });
  const sheet = async (o: any) =>
    treeUnzip(
      new Uint8Array(
        await (await el.exportExcel({ download: false, ...o })).arrayBuffer(),
      ),
    )['xl/worksheets/sheet1.xml']!;
  const off = await sheet({});
  expect(off).not.toContain('outlineLevel');
  const on = await sheet({ excelOutline: true });
  expect(on).toContain('<row r="4" outlineLevel="2">');
  expect(on).toContain('summaryBelow="1"');
  expect(
    await sheet({ excelOutline: true, excelSummaryPosition: 'above' }),
  ).toContain('summaryBelow="0"');
  const mirror = await sheet({
    excelOutline: true,
    excelOutlineMirrorCollapse: true,
  });
  expect(mirror).toMatch(/<row r="4" outlineLevel="2" hidden="1">/);
  expect(mirror).toMatch(/<row r="3" outlineLevel="1" collapsed="1">/);
  expect(mirror).not.toMatch(/<row r="2"[^>]*hidden/);
  const deep: any = { id: 'd0', name: 'd0' };
  let cur = deep;
  for (let i = 1; i < 10; i++) {
    cur.children = [{ id: 'd' + i, name: 'd' + i }];
    cur = cur.children[0];
  }
  const deepEl = await make(
    { columns: [{ field: 'name' }], defaultExpandDepth: 20 },
    [deep],
  );
  const dx = treeUnzip(
    new Uint8Array(
      await (
        await deepEl.exportExcel({
          download: false,
          excelOutline: true,
        })
      ).arrayBuffer(),
    ),
  )['xl/worksheets/sheet1.xml']!;
  expect(dx).toContain('<row r="11" outlineLevel="7">');
  el.setSelection(['a1x']);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const flat = await sheet({ excelOutline: true, scope: 'selected' });
  expect(flat).not.toContain('outlineLevel');
  expect(el.io.lastWarnings.join()).toContain('flat output');
  void warn;
});

test('TREE-A10-F10 excel styling and layout', async () => {
  const el = await grid({
    columns: [
      { field: 'name', header: 'Name' },
      { field: 'qty', header: 'Qty', excelNumberFormat: '#,##0.00' },
      { field: 'id', excelNumberFormat: 'bad<<code' },
    ],
  });
  const pack = async (o: any) =>
    treeUnzip(
      new Uint8Array(
        await (await el.exportExcel({ download: false, ...o })).arrayBuffer(),
      ),
    );
  const f = await pack({
    excelFreezeHeader: true,
    excelAutoWidth: true,
    excelIndentTreeColumn: true,
    excelRowStyle: (row: any) => (row.qty > 3 ? { bold: true } : undefined),
  });
  const sheet = f['xl/worksheets/sheet1.xml']!;
  const styles = f['xl/styles.xml']!;
  expect(styles).toContain('formatCode="#,##0.00"');
  expect(styles).toContain('indent="2"');
  expect(styles).not.toContain('bad&lt;&lt;code');
  expect(sheet).toContain('state="frozen"');
  expect(sheet).toMatch(/<col min="1" max="1" width="\d+/);
  expect(sheet).toMatch(/<c r="B2" s="\d+"><v>1<\/v><\/c>/);
  expect(sheet).not.toContain('>  Deep');
  expect(styles.match(/<xf /g)!.length).toBeLessThan(16);
  expect(el.io.lastWarnings.join()).toContain('invalid number format');
  expect(styles).not.toMatch(/rgb=/);
  const colored = await pack({
    excelHeaderStyle: { bold: true, fill: 'FFEEEEEE' },
  });
  expect(colored['xl/styles.xml']).toContain('FFEEEEEE');
});

test('TREE-A10-F11 aggregates and grand total', async () => {
  const el = await grid({
    columns: [
      { field: 'name', header: 'Name' },
      { field: 'qty', header: 'Qty', aggregate: 'sum' },
    ],
  });
  const none = treeCsvParse(await csv(el));
  expect(none[1]![1]).toBe('1');
  const vals = treeCsvParse(
    await csv(el, { exportAggregates: 'values', exportGrandTotal: 'All rows' }),
  );
  expect(vals[1]![1]).toBe('7');
  expect(vals[vals.length - 1]).toEqual(['All rows', '20']);
  expect(vals.length).toBe(1 + 7 + 1);
  const info = await csv(el, { exportAggregates: 'formulas' });
  expect(treeCsvParse(info)[1]![1]).toBe('7');
  expect(el.io.lastWarnings.join()).toContain('only supported in Excel');
  const x = treeUnzip(
    new Uint8Array(
      await (
        await el.exportExcel({
          download: false,
          exportAggregates: 'formulas',
          exportGrandTotal: true,
        })
      ).arrayBuffer(),
    ),
  )['xl/worksheets/sheet1.xml']!;
  expect(x).toContain('<f>SUBTOTAL(9,B3:B5)</f>');
  expect(x).toContain('<f>SUBTOTAL(9,B2:B8)</f>');
  expect(x).toContain('>Total<');
  const custom = await grid({
    columns: [
      { field: 'name' },
      { field: 'qty', aggregate: (r: any[]) => r.length },
    ],
  });
  const cx = treeUnzip(
    new Uint8Array(
      await (
        await custom.exportExcel({
          download: false,
          exportAggregates: 'formulas',
        })
      ).arrayBuffer(),
    ),
  )['xl/worksheets/sheet1.xml']!;
  expect(cx).not.toContain('<f>');
  expect(custom.io.lastWarnings.join()).toContain('no formula form');
});

test('TREE-A10-F11 aggregateRowPosition below puts group aggregates in summary rows', async () => {
  const el = await grid({
    columns: [
      { field: 'name', header: 'Name' },
      { field: 'qty', header: 'Qty', aggregate: 'sum' },
    ],
  });
  const rows = treeCsvParse(
    await csv(el, {
      exportAggregates: 'values',
      aggregateRowPosition: 'below',
      exportGrandTotal: 'All rows',
    }),
  );
  // header, 7 data rows, 3 summary rows (a1, a, b) and the grand total
  expect(rows.length).toBe(1 + 7 + 3 + 1);
  expect(rows[1]).toEqual(['Alpha', '1']);
  expect(rows.map((r) => r[0]!.trim())).toEqual([
    'Name',
    'Alpha',
    'A, "one"',
    'Deep',
    'Total A, "one"',
    'Alpha two',
    'Total Alpha',
    'Beta',
    "'  =cmd()".trim(),
    'Total Beta',
    'Gamma',
    'All rows',
  ]);
  expect(rows[4]![1]).toBe('3');
  expect(rows[6]![1]).toBe('7');
  expect(rows[9]![1]).toBe('6');
  const x = treeUnzip(
    new Uint8Array(
      await (
        await el.exportExcel({
          download: false,
          exportAggregates: 'formulas',
          aggregateRowPosition: 'below',
          aggregateRowLabel: 'Sum',
          exportGrandTotal: true,
        })
      ).arrayBuffer(),
    ),
  )['xl/worksheets/sheet1.xml']!;
  expect(x).toContain('<f>SUBTOTAL(9,B4:B4)</f>');
  expect(x).toContain('<f>SUBTOTAL(9,B3:B6)</f>');
  expect(x).toContain('Sum Alpha');
  expect(x).toContain('<f>SUBTOTAL(9,B2:B11)</f>');
  // default stays above
  const above = treeCsvParse(await csv(el, { exportAggregates: 'values' }));
  expect(above.length).toBe(8);
  expect(above[1]![1]).toBe('7');
});

test('TREE-A10-F12 lifecycle hooks and callbacks', async () => {
  const el = await grid();
  const result = await el.export('csv', { download: false });
  expect(result.blob).toBeInstanceOf(Blob);
  expect(result.blob.type).toContain('text/csv');
  expect((await el.export('json', { download: false })).blob.type).toBe(
    'application/json',
  );
  el.addEventListener('war-before-export', (e) => e.preventDefault(), {
    once: true,
  });
  const files = vi.fn();
  vi.stubGlobal('URL', { createObjectURL: files, revokeObjectURL() {} });
  await expect(el.export('csv')).rejects.toMatchObject({ code: 'cancelled' });
  expect(files).not.toHaveBeenCalled();
  const seen: unknown[] = [];
  const out = await csv(el, {
    processCellCallback: (c: any) => {
      seen.push(c.format);
      return c.column.field === 'qty' ? Number(c.value) * 2 : undefined;
    },
    prependContent: '# top',
    appendContent: '# end',
  });
  expect(lines(out)[0]).toBe('# top');
  expect(lines(out).pop()).toBe('# end');
  expect(lines(out)[2]).toBe('Alpha,2');
  expect(seen[0]).toBe('csv');
  const j = (await el.exportJson({
    download: false,
    prependContent: '# no',
  })) as string;
  expect(j.startsWith('[')).toBe(true);
  const rowcb = await csv(el, {
    processRowCallback: (c: any) => [c.rowId, 'x'],
  });
  expect(lines(rowcb)[1]).toBe('a,x');
  await expect(
    csv(el, { processCellCallback: async () => 'x' }),
  ).rejects.toMatchObject({ code: 'async-callback' });
  const first = el.export('csv', { download: false });
  const second = el.export('csv', { download: false });
  expect((await second).rowCount).toBe((await first).rowCount);
  await expect(el.export('nope')).rejects.toMatchObject({
    code: 'unknown-format',
  });
  const gone = el.export('csv', { download: false, chunkSize: 1 });
  el.remove();
  await expect(gone).rejects.toMatchObject({ code: 'destroyed' });
});

test('TREE-A10-F13 print builds every row of the scope without touching the grid', async () => {
  const el = await grid({ defaultExpandDepth: 0, selectionMode: 'multiple' });
  el.setSelection(['a1']);
  const before = JSON.stringify(el.getState(['expansion', 'selection']));
  const hooks = record(el, 'war-before-print');
  const after = record(el, 'war-after-print');
  const r = await el.print({
    preview: true,
    className: 'mine',
    hideColumns: ['qty'],
  });
  expect(r.rowCount).toBe(7);
  expect(r.html).toContain('<thead>');
  expect(r.html).toContain('display:table-header-group');
  expect(r.html).toContain('break-inside:avoid');
  expect(r.html).toContain('class="war-tree-grid-print mine"');
  expect(r.html).not.toContain('>Qty<');
  expect(r.html).toContain('Deep');
  expect(r.html).not.toMatch(/style=/);
  expect(hooks.length).toBe(1);
  const sel = await el.print({ preview: true, scope: 'selected' });
  expect(sel.rowCount).toBe(1);
  const vis = await el.print({ preview: true, expandAll: false });
  expect(vis.rowCount).toBe(3);
  const printer = vi.fn();
  const done = await el.print({ printer });
  expect(done.printed).toBe(true);
  expect(printer).toHaveBeenCalledOnce();
  expect(after.length).toBe(1);
  expect(JSON.stringify(el.getState(['expansion', 'selection']))).toBe(before);
  el.addEventListener('war-before-print', (e) => e.preventDefault(), {
    once: true,
  });
  expect((await el.print({ printer })).cancelled).toBe(true);
  const big = await make(
    { columns: [{ field: 'name' }] },
    Array.from({ length: 10000 }, (_, i) => ({ id: `r${i}`, name: `n${i}` })),
  );
  const warn = record(big, 'war-print-warning');
  const deny = vi.fn(() => false);
  const refused = await big.print({ printer, confirmLarge: deny });
  expect(refused.cancelled).toBe(true);
  expect(warn.length).toBe(1);
  expect(printer).toHaveBeenCalledOnce();
});

test('TREE-A10-F14 print page options', async () => {
  const el = await grid({
    columns: [
      { field: 'name', width: 200 },
      { field: 'qty', width: 100 },
    ],
  });
  const r = await el.print({
    preview: true,
    orientation: 'landscape',
    paperSize: 'Letter',
    title: 'My <b>title</b>',
    headerTemplate: 'Page {page} of {pages} - {title}',
    footerTemplate: '{date}',
  });
  expect(r.html).toContain('size:Letter landscape');
  expect(r.html).toContain(
    '@top-center{content:"Page " counter(page) " of " counter(pages) " - " "My <b>title</b>"}',
  );
  expect(r.html).toContain('My &lt;b&gt;title&lt;/b&gt;');
  expect(r.html).toContain('@bottom-center');
  const wide = await grid({
    columns: Array.from({ length: 12 }, (_, i) => ({
      field: i === 0 ? 'name' : 'c' + i,
      width: 300,
    })),
  });
  const fit = await wide.print({
    preview: true,
    fitToWidth: true,
    repeatTitle: true,
    title: 'T',
  });
  expect(fit.fontPt).toBe(8);
  expect(fit.chunks).toBeGreaterThan(1);
  expect(fit.html.match(/print-title/g)!.length).toBeGreaterThan(fit.chunks);
  const small = await el.print({
    preview: true,
    fitToWidth: true,
    fontScale: 1.2,
  });
  expect(small.chunks).toBe(1);
  expect(small.fontPt).toBeGreaterThanOrEqual(8);
  const none = await el.print({ preview: true, title: '' });
  expect(none.html).not.toContain('class="print-title"');
});

test('TREE-A10-F15 pdf export through an adapter', async () => {
  const el = await grid();
  await expect(el.exportPdf({ download: false })).rejects.toMatchObject({
    code: 'adapter-missing',
  });
  let model: any;
  el.registerExportAdapter('pdf', {
    render(m, o) {
      model = { m, o };
      return new Blob(['%PDF-fake'], { type: 'application/pdf' });
    },
  });
  const blob = await el.exportPdf({
    download: false,
    scope: 'filtered',
    hierarchyMode: 'level',
    columns: ['name'],
    pdfOrientation: 'landscape',
    pdfIndentPerLevel: 20,
  });
  expect(await blob.text()).toBe('%PDF-fake');
  expect(model.m.version).toBe(1);
  expect(model.m.columns.map((c: any) => c.header)).toEqual(['Level', 'Name']);
  expect(model.m.rows.length).toBe(7);
  expect(model.m.rows[2].cells).toEqual(['2', 'Deep']);
  expect(model.o).toMatchObject({
    orientation: 'landscape',
    indentPerLevel: 20,
  });
  el.registerExportAdapter('pdf', {
    modelVersion: 2,
    render: () => new Uint8Array(),
  });
  await expect(el.exportPdf({ download: false })).rejects.toMatchObject({
    code: 'adapter-version',
  });
  el.registerExportAdapter('pdf', {
    render: () => {
      throw new Error('boom');
    },
  });
  const errs = record(el, 'war-export-error');
  await expect(el.exportPdf({ download: false })).rejects.toMatchObject({
    code: 'adapter-error',
  });
  expect(errs[0]!.detail.message).toBe('boom');
});

test('TREE-A10-F16 json import shapes and modes', async () => {
  const el = await grid({}, []);
  const done = record(el, 'war-import-complete');
  const nested = JSON.stringify(data());
  const rep = await el.importJson(nested);
  expect(rep.shape).toBe('nested');
  expect(rep.inserted).toBe(7);
  expect(done[0]!.detail).toMatchObject({
    inserted: 7,
    updated: 0,
    skipped: 0,
    errors: 0,
  });
  expect(el.getNodeById('a1x')!.parent!.id).toBe('a1');
  const flat = (await el.exportJson({
    download: false,
    jsonShape: 'flat',
  })) as string;
  const copy = await grid({}, []);
  const r2 = await copy.importJson(flat);
  expect(r2.shape).toBe('flat');
  expect(copy.getRootNodes().map((n) => n.id)).toEqual(['a', 'b', 'c']);
  expect(copy.getNodeById('b1')!.parent!.id).toBe('b');
  const merged = await el.importJson(
    [
      { id: 'a2', name: 'Changed' },
      { id: 'new', parentId: 'c', name: 'N' },
    ],
    { mode: 'merge', shape: 'flat' },
  );
  expect(merged).toMatchObject({ updated: 1, inserted: 1 });
  expect((el.getNodeById('a2')!.row as any).name).toBe('Changed');
  expect(el.getNodeById('a1')).toBeDefined();
  expect(el.getNodeById('new')!.parent!.id).toBe('c');
  await el.importJson([{ id: 'a2', name: 'Only' }], {
    mode: 'merge',
    shape: 'flat',
    deleteMissing: true,
  });
  expect(el.getNodeById('a1')).toBeUndefined();
  const orphan = await grid({}, []);
  const o1 = await orphan.importJson(
    [{ id: 'x', parentId: 'zzz', name: 'X' }],
    { shape: 'flat' },
  );
  expect(orphan.getRootNodes().length).toBe(1);
  expect(o1.errors).toBe(0);
  const o2 = await orphan.importJson(
    [{ id: 'x', parentId: 'zzz', name: 'X' }],
    { shape: 'flat', orphanPolicy: 'reject' },
  );
  expect(o2.issues[0]!.code).toBe('orphan');
  const cyc = await orphan.importJson(
    [
      { id: 'p', parentId: 'q' },
      { id: 'q', parentId: 'p' },
    ],
    { shape: 'flat' },
  );
  expect(cyc.issues.some((i) => i.code === 'cycle')).toBe(true);
  const dup = await orphan.importJson(
    [
      { id: 'd', parentId: null },
      { id: 'd', parentId: null },
    ],
    { shape: 'flat' },
  );
  expect(dup.issues[0]!.code).toBe('duplicate-id');
  await expect(orphan.importJson('{"a": ,}')).rejects.toMatchObject({
    code: 'parse-error',
    line: 1,
  });
  const mapped = await grid({}, []);
  await mapped.importJson([{ key: 'm', title: 'T' }], {
    fieldMap: { key: 'id', title: 'name' },
    shape: 'flat',
  });
  expect((mapped.getNodeById('m')!.row as any).name).toBe('T');
});

test('TREE-A10-F17 csv import hierarchy modes', async () => {
  const el = await grid({}, []);
  const pre = await el.importPreview('Name;Qty\nA;1\nB;2', {
    hierarchyMode: 'level',
    levelColumnHeader: 'Qty',
  });
  expect(pre.delimiter).toBe(';');
  const lvl = await el.importPreview('Level,Name\n0,A\n1,B\n1,C\n0,D', {
    hierarchyMode: 'level',
  });
  expect(
    lvl.rows.map((r) => [
      r.data['name'],
      r.parentId === null
        ? null
        : lvl.rows.find((x) => x.id === r.parentId)!.data['name'],
    ]),
  ).toEqual([
    ['A', null],
    ['B', 'A'],
    ['C', 'A'],
    ['D', null],
  ]);
  expect(el.getRootNodes().length).toBe(0);
  const jump = await el.importPreview('Level,Name\n0,A\n2,B', {
    hierarchyMode: 'level',
  });
  expect(jump.issues[0]).toMatchObject({ line: 3, code: 'level-jump' });
  const ind = await el.importPreview('Name\nA\n  B\n    C\n\tX', {
    hierarchyMode: 'indent',
  });
  expect(ind.rows.map((r) => r.level)).toEqual([0, 1, 2, 1]);
  const path = await el.importPreview(
    'Path,Qty\nroot / mid / leaf,1\nroot / mid / other,2\nroot / x,3',
    { hierarchyMode: 'path' },
  );
  expect(path.rows.map((r) => r.data['name'])).toEqual([
    'root',
    'mid',
    'leaf',
    'other',
    'x',
  ]);
  expect(path.rows.filter((r) => r.data['name'] === 'mid').length).toBe(1);
  const bom = '﻿Name,Note\n"line1\nline2",x';
  const b = await el.importCsv(bom, {
    hierarchyMode: 'level',
    hasHeader: true,
  });
  expect(b.inserted).toBe(1);
  expect((el.getRootNodes()[0]!.row as any).name).toBe('line1\nline2');
  const mapped = await grid({}, []);
  await mapped.importCsv('Title,N\nT,5', {
    columnMap: { Title: 'name', N: 'qty' },
    hierarchyMode: 'level',
  });
  expect(mapped.getRootNodes()[0]!.row as any).toMatchObject({
    name: 'T',
    qty: 5,
  });
  const short = await el.importPreview('Level,Name\n0,A,extra', {
    hierarchyMode: 'level',
  });
  expect(short.issues[0]!.code).toBe('field-count');
});

test('TREE-A10-F18 import validation and report', async () => {
  const el = await grid(
    {
      columns: [
        {
          field: 'name',
          header: 'Name',
          validator: (v: string) => (v === 'bad' ? 'name is bad' : true),
        },
        { field: 'qty', header: 'Qty', type: 'number' },
        { field: 'day', header: 'Day', type: 'date' },
      ],
    },
    [],
  );
  const src =
    'Level,Name,Qty,Day\n0,ok,"1.234,5",2024-02-03\n1,bad,x,03/02/2024\n1,kid,2,2024-13-01';
  const flag = await el.importCsv(src, {
    hierarchyMode: 'level',
    validation: 'flag',
    locale: 'de-DE',
  });
  expect(flag.inserted).toBe(3);
  expect((el.getNodeById('row-2')!.row as any).qty).toBe(1234.5);
  expect((el.getNodeById('row-2')!.row as any).day).toBeInstanceOf(Date);
  const codes = el.getImportReport().issues.map((i) => i.code);
  expect(codes).toEqual(
    expect.arrayContaining(['validator', 'invalid-number', 'invalid-date']),
  );
  expect(el.getImportReport().issues[0]).toMatchObject({
    line: 3,
    field: 'name',
    value: 'bad',
    message: 'name is bad',
  });
  const skip = await el.importCsv(src, {
    hierarchyMode: 'level',
    validation: 'skipInvalid',
    locale: 'de-DE',
  });
  expect(skip.skipped).toBe(2);
  expect(skip.inserted).toBe(1);
  const strict = await el.importCsv(src, {
    hierarchyMode: 'level',
    validation: 'strict',
    locale: 'de-DE',
  });
  expect(strict.aborted).toBe(true);
  expect(strict.inserted).toBe(0);
  const dates = await el.importCsv('Level,Day\n0,03/02/2024', {
    hierarchyMode: 'level',
    dateFormats: ['DD/MM/YYYY'],
    validation: 'flag',
  });
  expect(dates.issues.length).toBe(0);
  expect(el.exportImportReportCsv().split('\n')[0]).toBe(
    'line,field,value,code,message',
  );
  const throwing = await grid(
    {
      columns: [
        {
          field: 'name',
          validator: () => {
            throw new Error('v-boom');
          },
        },
      ],
    },
    [],
  );
  const t = await throwing.importCsv('Level,Name\n0,a', {
    hierarchyMode: 'level',
    validation: 'flag',
  });
  expect(t.issues[0]!.code).toBe('validator-error');
  const many =
    'Level,Name\n' + Array.from({ length: 250 }, () => '0,bad').join('\n');
  const named = await grid(
    { columns: [{ field: 'name', validator: () => 'no' }] },
    [],
  );
  await named.importCsv(many, {
    hierarchyMode: 'level',
    validation: 'skipInvalid',
  });
  const page = named.getImportReport({ page: 1, pageSize: 100 });
  expect(page.total).toBe(250);
  expect(page.pages).toBe(3);
  expect(page.issues.length).toBe(100);
  expect(named.getImportReport().errors).toBe(250);
  const parsed = await grid(
    {
      columns: [
        { field: 'name', importParser: (raw: string) => raw.toUpperCase() },
      ],
    },
    [],
  );
  await parsed.importCsv('Level,Name\n0,abc', { hierarchyMode: 'level' });
  expect((parsed.getRootNodes()[0]!.row as any).name).toBe('ABC');
});

test('TREE-A10-F19 state round trip, migration and URL encoding', async () => {
  const el = await grid({ defaultExpandDepth: 0 });
  el.setSortModel([{ colId: 'qty', sort: 'desc' }]);
  el.setFilterModel({
    version: 1,
    columns: { name: { type: 'text', operator: 'contains', value: 'a' } },
  });
  void el.setNodeExpanded('a', true);
  el.setSelection(['b']);
  el.setColumnVisible('qty', false);
  await el.updateComplete;
  const state = el.getState();
  expect(state.version).toBe(1);
  expect(Object.keys(state)).toEqual(
    expect.arrayContaining([
      'columns',
      'sort',
      'filters',
      'expansion',
      'selection',
      'scroll',
    ]),
  );
  const other = await grid({ defaultExpandDepth: 0 });
  const res = other.setState(state);
  await other.updateComplete;
  expect(res.applied.length).toBe(6);
  expect(JSON.stringify(other.getState())).toBe(JSON.stringify(state));
  const url = other.encodeState(state);
  expect(url).toMatch(/^[A-Za-z0-9_-]+$/);
  expect(other.decodeState(url)).toEqual(state);
  other.setSortModel([]);
  other.setState(state, { parts: ['columns'] });
  expect(other.getSortModel()).toEqual([]);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const odd = JSON.parse(JSON.stringify(state));
  odd.columns.columns.push({ id: 'ghost', hidden: false });
  odd.filters.columns.ghost = {
    type: 'text',
    operator: 'contains',
    value: 'x',
  };
  const r2 = other.setState(odd);
  expect(r2.ignoredColumns).toEqual(['ghost']);
  expect(r2.warnings.join()).toContain('ghost');
  const migrated = vi.fn((s: any) => ({ ...s, version: 1 }));
  const m = await grid({ migrateState: migrated, stateVersion: 1 });
  m.setState({ ...state, version: 0 });
  expect(migrated).toHaveBeenCalledWith(expect.anything(), 0);
  void warn;
  const early = document.createElement('war-tree-grid');
  early.columns = cols;
  const rr = early.setState({
    version: 1,
    sort: [{ colId: 'qty', sort: 'asc' }],
  });
  expect(rr.pending).toBe(true);
  early.data = data();
  document.body.append(early);
  await early.updateComplete;
  await early.updateComplete;
  expect(early.getSortModel()[0]).toMatchObject({ colId: 'qty', sort: 'asc' });
  const changes = record(early, 'war-state-change');
  early.setSortModel([]);
  await treeDelay(5);
  expect(changes.length).toBeGreaterThan(0);
});

test('TREE-A10-F20 expansion state and persistence', async () => {
  const el = await grid({ defaultExpandDepth: 9 });
  const full = el.getState(['expansion']).expansion!;
  expect(full.mode).toBe('expanded');
  expect(full.ids.sort()).toEqual(['a', 'a1', 'b']);
  void el.setNodeExpanded('b', false);
  const exc = el.getState(['expansion']);
  el.expansionStateMode = 'collapsed-exceptions';
  expect(el.getState(['expansion']).expansion).toEqual({
    mode: 'collapsed-exceptions',
    ids: ['b'],
  });
  el.expansionStateMode = 'auto';
  expect(el.getState(['expansion']).expansion!.mode).toBe(
    'collapsed-exceptions',
  );
  const target = await grid({
    defaultExpandDepth: 0,
    expansionStateMode: 'collapsed-exceptions',
  });
  target.setState({
    version: 1,
    expansion: { mode: 'collapsed-exceptions', ids: ['b', 'gone'] },
  });
  expect(target.isExpanded('a')).toBe(true);
  expect(target.isExpanded('b')).toBe(false);
  expect(target.viewState.lastDropped).toEqual(['gone']);
  void exc;
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: vi.fn((k: string, v: string) => void store.set(k, v)),
    removeItem: (k: string) => void store.delete(k),
  };
  const p = await grid({
    defaultExpandDepth: 0,
    persistState: { storage, key: 'k', parts: ['expansion'], debounceMs: 10 },
  });
  void p.setNodeExpanded('a', true);
  void p.setNodeExpanded('b', true);
  await treeDelay(40);
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  expect(JSON.parse(store.get('k')!).expansion.ids.sort()).toEqual(['a', 'b']);
  const q = await grid({
    defaultExpandDepth: 0,
    persistState: { storage, key: 'k', parts: ['expansion'] },
  });
  await treeDelay(10);
  await q.updateComplete;
  expect(q.isExpanded('b')).toBe(true);
  await p.clearPersistedState();
  expect(store.has('k')).toBe(false);
  const quota = {
    getItem: () => null,
    setItem: () => {
      throw new Error('quota exceeded');
    },
  };
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const f = await grid({
    defaultExpandDepth: 0,
    persistState: { storage: quota, key: 'k', debounceMs: 5 },
  });
  const errs = record(f, 'war-state-persist-error');
  void f.setNodeExpanded('a', true);
  await treeDelay(30);
  expect(errs.length).toBeGreaterThan(0);
  void warn;
  const noIds = await make(
    {
      columns: [{ field: 'name' }],
      persistState: { storage, key: 'n', parts: ['expansion'], debounceMs: 5 },
    },
    [{ name: 'x', children: [{ name: 'y' }] }],
  );
  void noIds.setNodeExpanded(noIds.getRootNodes()[0]!.id, true);
  await treeDelay(30);
  expect(store.has('n')).toBe(false);
  const moved = await grid({ defaultExpandDepth: 9 });
  moved.applyTransaction({ move: [{ id: 'a1', newParentId: 'b' }] });
  expect(moved.getState(['expansion']).expansion!.ids).toContain('a1');
});

test('TREE-A10-F21 worker export, progress and cancel', async () => {
  const big = Array.from({ length: 50 }, (_, i) => ({
    id: `r${i}`,
    name: `n${i}`,
    qty: i,
  }));
  const el = await make({ columns: cols }, big);
  const plain = await csv(el);
  const progress = record(el, 'war-export-progress');
  const chunked = await csv(el, { chunkSize: 10 });
  expect(chunked).toBe(plain);
  expect(progress.map((e) => e.detail.processed)).toEqual(
    expect.arrayContaining([10, 20, 30, 40, 50]),
  );
  expect(progress[0]!.detail.total).toBe(50);
  class FakeWorker {
    onmessage: ((e: { data: string }) => void) | null = null;
    onerror: (() => void) | null = null;
    postMessage(msg: any) {
      // eslint-disable-next-line @typescript-eslint/no-implied-eval
      const fn = new Function(`return ${(globalThis as any).__ser}`)();
      setTimeout(() => this.onmessage?.({ data: fn(msg.m, msg.f) }), 0);
    }
    terminate() {}
  }
  const { treeCsvSerialize } = await import('./tree-io-core.js');
  (globalThis as any).__ser = treeCsvSerialize.toString();
  vi.stubGlobal('Worker', FakeWorker);
  vi.stubGlobal('URL', {
    createObjectURL: () => 'blob:w',
    revokeObjectURL() {},
  });
  const viaWorker = await el.export('csv', {
    download: false,
    exportInWorker: true,
  });
  expect(viaWorker.workerUsed).toBe(true);
  expect(viaWorker.text).toBe(plain);
  const below = await el.export('csv', {
    download: false,
    exportInWorker: 'auto',
    workerThreshold: 100,
  });
  expect(below.workerUsed).toBe(false);
  const above = await el.export('csv', {
    download: false,
    exportInWorker: 'auto',
    workerThreshold: 10,
  });
  expect(above.workerUsed).toBe(true);
  vi.unstubAllGlobals();
  const noWorker = await el.export('csv', {
    download: false,
    exportInWorker: true,
  });
  expect(noWorker.workerUsed).toBe(false);
  expect(noWorker.warnings.join()).toContain('main thread');
  const job = el.export('csv', { download: false, chunkSize: 5 });
  job.cancel();
  await expect(job).rejects.toMatchObject({ code: 'cancelled' });
  const ac = new AbortController();
  const j2 = el.export('csv', {
    download: false,
    chunkSize: 5,
    signal: ac.signal,
  });
  ac.abort();
  await expect(j2).rejects.toMatchObject({ code: 'cancelled' });
  expect(progress.length).toBeGreaterThan(0);
  await el.export('csv', { download: false });
});

test('TREE-A10 flat top-level props alias the options objects and callbacks fire', async () => {
  const el = await grid({
    exportOptions: { fileName: 'from-object', csv: { delimiter: ';' } },
    exportFileName: 'flat',
    exportScope: 'all',
    importOptions: { delimiter: ',' },
    importDelimiter: ';',
    importHasHeader: true,
    printOptions: { title: 'from-object' },
    printTitle: 'Flat title',
    printHideColumns: ['qty'],
  });
  // flat property beats the object; the call argument beats both
  await el.exportCsv({ download: false });
  expect(el.io.lastResult!.fileName).toBe('flat.csv');
  await el.exportCsv({ download: false, fileName: 'call' });
  expect(el.io.lastResult!.fileName).toBe('call.csv');
  el.exportFileName = undefined;
  await el.exportCsv({ download: false });
  expect(el.io.lastResult!.fileName).toBe('from-object.csv');
  // import and print
  const pre = await el.importPreview('Name;Qty\nA;1\nB;2', {});
  expect(JSON.stringify(pre)).toContain('"A"');
  const printed = await el.print({ preview: true });
  expect(printed.html).toContain('Flat title');
  expect(printed.html).not.toContain('>Qty<');
  // callbacks are shortcuts for the events
  const seen: string[] = [];
  el.onExportComplete = () => seen.push('export');
  el.onBeforePrint = () => seen.push('before');
  el.onAfterPrint = () => seen.push('after');
  el.onExportProgress = () => seen.push('progress');
  await el.exportCsv({ download: false });
  await el.print({ printer: vi.fn() });
  expect(seen).toEqual(expect.arrayContaining(['export', 'before', 'after']));
  // stateParts merges into persistState
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
  const p = await grid({
    defaultExpandDepth: 0,
    persistState: {
      storage,
      key: 'alias',
      parts: ['selection'],
      debounceMs: 5,
    },
    stateParts: ['expansion'],
  });
  void p.setNodeExpanded('a', true);
  await treeDelay(30);
  expect(Object.keys(JSON.parse(store.get('alias')!))).toContain('expansion');
  expect(Object.keys(JSON.parse(store.get('alias')!))).not.toContain(
    'selection',
  );
});

test('TREE-A10-F21 JSON and Excel generation run in a worker with identical output, fallback and cancel', async () => {
  const { treeHandleExport } = await import('./tree-io-worker.js');
  const sent: string[] = [];
  class FakeWorker {
    onmessage: ((e: { data: unknown }) => void) | null = null;
    onerror: (() => void) | null = null;
    terminated = false;
    postMessage(req: any) {
      sent.push(req.kind);
      queueMicrotask(() => {
        if (!this.terminated) this.onmessage?.({ data: treeHandleExport(req) });
      });
    }
    terminate() {
      this.terminated = true;
    }
  }
  const fac = () => new FakeWorker() as unknown as Worker;
  const el = await grid({});
  const plainJson = await el.export('json', { download: false });
  const workerJson = await el.export('json', {
    download: false,
    exportInWorker: true,
    exportWorkerFactory: fac,
  });
  expect(el.io.lastResult!.workerUsed).toBe(true);
  expect(workerJson.text).toEqual(plainJson.text);
  const plainX = await el.export('xlsx', {
    download: false,
    excelOutline: true,
  });
  const workerX = await el.export('xlsx', {
    download: false,
    excelOutline: true,
    exportInWorker: true,
    exportWorkerFactory: fac,
  });
  expect(el.io.lastResult!.workerUsed).toBe(true);
  expect(sent).toEqual(['json', 'xlsx']);
  const bytes = async (b: Blob) => [...new Uint8Array(await b.arrayBuffer())];
  expect(await bytes(workerX.blob)).toEqual(await bytes(plainX.blob));
  // auto uses the worker only above the threshold
  sent.length = 0;
  await el.export('json', {
    download: false,
    exportInWorker: 'auto',
    workerThreshold: 100,
    exportWorkerFactory: fac,
  });
  expect(sent).toEqual([]);
  await el.export('json', {
    download: false,
    exportInWorker: 'auto',
    workerThreshold: 3,
    exportWorkerFactory: fac,
  });
  expect(sent).toEqual(['json']);
  // a crash falls back to the main thread with a warning
  class Crashing extends FakeWorker {
    override postMessage() {
      queueMicrotask(() => this.onerror?.());
    }
  }
  await el.export('json', {
    download: false,
    exportInWorker: true,
    exportWorkerFactory: () => new Crashing() as unknown as Worker,
  });
  expect(el.io.lastResult!.workerUsed).toBe(false);
  expect(el.io.lastWarnings.join()).toContain('worker crashed');
  // a blocked worker (CSP) falls back too
  await el.export('json', {
    download: false,
    exportInWorker: true,
    exportWorkerFactory: () => {
      throw new Error('blocked');
    },
  });
  expect(el.io.lastWarnings.join()).toContain('worker blocked');
  // abort terminates the worker and rejects as cancelled
  const ctl = new AbortController();
  class Silent extends FakeWorker {
    override postMessage() {
      /* never answers */
    }
  }
  const pending = el.export('json', {
    download: false,
    exportInWorker: true,
    signal: ctl.signal,
    exportWorkerFactory: () => new Silent() as unknown as Worker,
  });
  await treeDelay(5);
  ctl.abort();
  await expect(pending).rejects.toMatchObject({ code: 'cancelled' });
});
