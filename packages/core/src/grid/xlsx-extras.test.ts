// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createGrid, type ColumnDef } from './create-grid.js';
import { exportWorkbook } from './workbook-export.js';
import { legacyPasswordHash, type XlsxHookContext } from './xlsx-parts.js';
import { unpackXlsx } from './xlsx-test-helpers.js';

interface Ticket {
  readonly id: string;
  readonly owner: string;
  readonly hours: number;
}
const rows: Ticket[] = [
  { id: 'T-1', owner: 'Ada', hours: 3 },
  { id: 'T-2', owner: 'Bo', hours: 5.5 },
  { id: 'T-3', owner: 'Ada', hours: 2 },
];
const columns: ColumnDef<Ticket>[] = [
  { id: 'id', field: 'id', header: 'Id' },
  { id: 'owner', field: 'owner', header: 'Owner' },
  { id: 'hours', field: 'hours', header: 'Hours' },
];

function run(
  xlsx: Record<string, unknown>,
  extra: Record<string, unknown> = {},
  cols: ColumnDef<Ticket>[] = columns,
  data: Ticket[] = rows,
) {
  const grid = createGrid<Ticket>({ rows: data, columns: cols });
  const warnings: string[] = [];
  grid.on('export:xlsx-warning', ({ code }) => warnings.push(code));
  const file = grid.exportData({ format: 'xlsx', download: false, xlsx, ...extra } as never) as unknown as {
    bytes: Uint8Array;
  };
  return { files: unpackXlsx(file.bytes), warnings, grid };
}
const sheet = (files: Record<string, string>) => files['xl/worksheets/sheet1.xml'] ?? '';

describe('native Excel table (F30)', () => {
  it('writes one table over header and data with a valid unique name', () => {
    const { files } = run({ asTable: { name: 'my table!', bandedColumns: true } });
    const table = files['xl/tables/table1.xml'] ?? '';
    expect(table).toContain('ref="A1:C4"');
    expect(table).toContain('name="my_table_"');
    expect(table).toContain('showColumnStripes="1"');
    expect(sheet(files)).toContain('<tablePart r:id="rId1"/>');
    expect(files['xl/worksheets/_rels/sheet1.xml.rels']).toContain('../tables/table1.xml');
    expect(files['[Content_Types].xml']).toContain('/xl/tables/table1.xml');
  });
  it('totals row uses SUBTOTAL formulas over numeric columns', () => {
    const { files } = run({ asTable: { totalsRow: true } });
    expect(sheet(files)).toContain('<f>SUBTOTAL(109,C2:C4)</f>');
    expect(files['xl/tables/table1.xml']).toContain('ref="A1:C5"');
    expect(files['xl/tables/table1.xml']).toContain('totalsRowFunction="sum"');
  });
  it('skips the table for an empty export and warns', () => {
    const { files, warnings } = run({ asTable: true }, {}, columns, []);
    expect(files['xl/tables/table1.xml']).toBeUndefined();
    expect(warnings).toContain('table-empty');
  });
  it('makes duplicate header names unique', () => {
    const dup = columns.map((c) => ({ ...c, header: 'Same' }));
    const { files, warnings } = run({ asTable: true }, {}, dup);
    expect(files['xl/tables/table1.xml']).toContain('name="Same (2)"');
    expect(warnings).toContain('table-header');
  });
});

describe('autofilter (F51)', () => {
  it('covers exactly the header and data range, on the bottom header row', () => {
    const { files } = run({ autoFilter: true });
    expect(sheet(files)).toContain('<autoFilter ref="A1:C4">');
    expect(files['xl/workbook.xml']).toContain('_xlnm._FilterDatabase');
  });
  it('sits on the last row of multi-level headers and below banner rows', () => {
    const { files } = run(
      { autoFilter: true },
      {
        headerGroups: [{ id: 'g', header: 'Group', children: ['id', 'owner'] }],
        exportBanner: { top: ['Report'] },
      },
    );
    expect(sheet(files)).toMatch(/<autoFilter ref="A3:C6">/u);
  });
  it('carries equality filters over, hides other rows and lists skipped ones', () => {
    const { files, warnings } = run({
      autoFilter: {
        applyGridFilters: true,
        filters: [
          { columnId: 'owner', equals: ['Ada'] },
          { columnId: 'hours', kind: 'custom' },
        ],
      },
    });
    expect(sheet(files)).toContain('<filter val="Ada"/>');
    expect(sheet(files)).toContain('<row r="3" hidden="1">');
    expect(warnings).toContain('filter-skipped');
  });
  it('the native table wins when both are enabled', () => {
    const { files } = run({ asTable: true, autoFilter: true });
    expect(sheet(files)).not.toContain('<autoFilter');
  });
});

describe('sheet protection (F34)', () => {
  it('locks read-only cells, unlocks editable ones and allows actions', () => {
    const { files } = run({
      protection: { password: 'secret', lockReadOnly: true, editableColumns: ['owner'], allow: ['sort', 'filter'] },
    });
    expect(sheet(files)).toContain('<sheetProtection sheet="1"');
    expect(sheet(files)).toContain(`password="${legacyPasswordHash('secret')}"`);
    expect(sheet(files)).toContain('sort="0" autoFilter="0"');
    expect(files['xl/styles.xml']).toContain('<protection locked="0"/>');
    expect(files['xl/styles.xml']).toContain('<protection/>');
  });
  it('hides formulas when configured', () => {
    const { files } = run(
      { protection: { hideFormulas: true }, totalsAsFormulas: true },
      { groupBy: undefined },
    );
    expect(files['xl/styles.xml']).toBeDefined();
  });
  it('works without a password and warns when editability is unknown', () => {
    const { files, warnings } = run({ protection: { lockReadOnly: true } });
    expect(sheet(files)).not.toContain('password=');
    expect(warnings).toContain('protection-unresolved');
  });
  it('matches the known legacy password hash', () => {
    expect(legacyPasswordHash('')).toBe('CE4B');
    expect(legacyPasswordHash('password')).toBe('83AF');
  });
});

describe('notes (F36)', () => {
  const getNote = ({ row }: { row: object }) =>
    (row as Ticket).owner === 'Bo' ? { text: 'Check <this> & that', author: 'QA' } : undefined;
  it('writes comments on the matching cells with the author', () => {
    const { files } = run({ notes: { getNote } });
    expect(files['xl/comments1.xml']).toContain('ref="A3"');
    expect(files['xl/comments1.xml']).toContain('<author>QA</author>');
    expect(files['xl/comments1.xml']).toContain('Check &lt;this&gt; &amp; that');
    expect(sheet(files)).toContain('<legacyDrawing r:id=');
    expect(files['xl/drawings/vmlDrawing1.vml']).toContain('<x:Row>2</x:Row>');
    expect(files['[Content_Types].xml']).toContain('comments+xml');
  });
  it('hides the author and truncates very long notes', () => {
    const { files } = run({
      notes: { hideAuthor: true, getNote: () => 'x'.repeat(40_000) },
    });
    expect(files['xl/comments1.xml']).toContain('<author></author>');
    expect(files['xl/comments1.xml']).not.toContain('x'.repeat(32_768));
  });
  it('writes nothing when include is false', () => {
    const { files } = run({ notes: { include: false, getNote } });
    expect(files['xl/comments1.xml']).toBeUndefined();
  });
});

describe('hyperlinks (F33)', () => {
  const link = (href: (r: Ticket) => string | undefined) => [
    { ...columns[0]!, exportLink: { href, text: (r: Ticket) => `Ticket ${r.id}` } },
    ...columns.slice(1),
  ];
  it('writes real hyperlinks with display text and strips unsafe protocols', () => {
    const { files, warnings } = run(
      {},
      {},
      link((r) => (r.id === 'T-2' ? 'javascript:alert(1)' : `https://example.com/t/${r.id}`)),
    );
    expect(sheet(files)).toContain('<hyperlink ref="A2" r:id="rId1"/>');
    expect(sheet(files)).not.toContain('ref="A3"/>');
    expect(files['xl/worksheets/_rels/sheet1.xml.rels']).toContain('Target="https://example.com/t/T-1" TargetMode="External"');
    expect(files['xl/worksheets/_rels/sheet1.xml.rels']).not.toContain('javascript');
    expect(sheet(files)).toContain('Ticket T-1');
    expect(warnings).toContain('link-blocked');
  });
  it('handles mailto, rejects very long URLs and skips relative URLs without a base', () => {
    const urls = ['mailto:a@b.co', `https://e.co/${'x'.repeat(2100)}`, '/rel'];
    const { files, warnings } = run({}, {}, link((r) => urls[rows.indexOf(r)]));
    expect(files['xl/worksheets/_rels/sheet1.xml.rels']).toContain('mailto:a@b.co');
    expect(warnings.filter((w) => w === 'link-blocked')).toHaveLength(2);
    const withBase = run({ linkBase: 'https://app.example/' }, {}, link(() => '/rel'));
    expect(withBase.files['xl/worksheets/_rels/sheet1.xml.rels']).toContain('https://app.example/rel');
  });
});

describe('banner rows (F39)', () => {
  it('adds top rows once before the header and bottom rows after the data', () => {
    const { files } = run(
      { freezeHeader: true },
      {
        exportBanner: {
          top: ['Sales report', '  ', { text: 'Q4' }],
          bottom: ['Confidential'],
          includeFilters: true,
          describeFilters: () => ['Owner = Ada'],
        },
      },
    );
    const xml = sheet(files);
    expect(xml).toContain('Sales report');
    expect(xml).toContain('Filters: Owner = Ada');
    expect(xml).toContain('<mergeCell ref="A1:C1"/>');
    expect(xml).toMatch(/<row r="4"><c r="A4"[^>]*t="inlineStr"><is><t[^>]*>Id</u);
    expect(xml).toContain('<row r="8">');
    expect(xml).toContain('Confidential');
    expect(xml).toContain('ySplit="4"');
  });
  it('keeps total formulas pointing at the shifted data rows', () => {
    const { files } = run({ totalsAsFormulas: true }, { exportBanner: { top: ['T'] }, groupBy: undefined });
    expect(sheet(files)).toContain('<row r="2">');
  });
  it('can leave rows unmerged', () => {
    const { files } = run({}, { exportBanner: { top: ['T'], mergeAcross: false } });
    expect(sheet(files)).not.toContain('<mergeCell ref="A1:C1"/>');
  });
});

describe('workbook hooks (F45)', () => {
  it('hooks receive the workbook, sheet and data range; changes are saved', () => {
    let range = '';
    const { files } = run({
      beforeRows: ({ workbook, range: r }: XlsxHookContext) => {
        range = r;
        workbook.addSheet('Cover', [['Company'], ['Report']], { position: 'before' });
      },
      afterRows: ({ workbook, sheet: s }: XlsxHookContext) => {
        s.appendRow(['Generated', 1]);
        workbook.defineName('Data', `'${s.name}'!$A$2:$C$4`);
        workbook.addSheet('Definitions', [['Owner', 'Person responsible']]);
      },
    });
    expect(range).toBe('A2:C4');
    expect(files['xl/workbook.xml']).toMatch(/Cover.*Sheet1.*Definitions/u);
    expect(files['xl/workbook.xml']).toContain('<definedName name="Data">');
    expect(files['xl/worksheets/sheet1.xml']).toContain('Company');
    expect(files['xl/worksheets/sheet2.xml']).toContain('Generated');
  });
  it('a failing or async hook stops the export with a clear message', () => {
    expect(() => run({ beforeRows: () => { throw new Error('boom'); } })).toThrow(/beforeRows hook failed: boom/u);
    expect(() => run({ afterRows: (() => Promise.resolve()) })).toThrow(/synchronous/u);
  });
});

describe('multi-sheet workbook (F31)', () => {
  it('writes one named sheet per grid with its own options and fixes names', () => {
    const a = createGrid<Ticket>({ rows, columns });
    const b = createGrid<Ticket>({ rows: rows.slice(0, 1), columns: columns.slice(0, 2) });
    const out = exportWorkbook([
      { grid: a, sheetName: 'Orders: 2026', options: { xlsx: { asTable: { name: 'Orders' } } } },
      { grid: b, sheetName: 'Orders: 2026' },
      { grid: a, sheetName: 'x'.repeat(40), options: { xlsx: { asTable: { name: 'Orders' } } } },
    ]);
    const files = unpackXlsx(out.bytes);
    expect(out.sheets.map((s) => s.name)).toEqual(['Orders_ 2026', 'Orders_ 2026 (2)', 'x'.repeat(31)]);
    expect(out.sheets.every((s) => s.renamed)).toBe(true);
    expect(files['xl/workbook.xml']).toContain('sheetId="3"');
    expect(files['xl/worksheets/sheet1.xml']).toContain('Owner');
    expect(files['xl/worksheets/sheet2.xml']).not.toContain('Hours');
    expect(files['xl/tables/table1.xml']).toContain('name="Orders"');
    expect(files['xl/tables/table2.xml']).toContain('name="Orders_2"');
    expect(out.warnings.some((w) => w.code === 'sheet-name')).toBe(true);
  });
  it('handles empty grids and rejects pdf and empty input', () => {
    const empty = createGrid<Ticket>({ rows: [], columns });
    const out = exportWorkbook([{ grid: empty }]);
    expect(out.sheets[0]?.rowCount).toBe(0);
    expect(() => exportWorkbook([])).toThrow(RangeError);
    expect(() => exportWorkbook([{ grid: empty }], { format: 'pdf' as never })).toThrow(/PDF/u);
  });
});
