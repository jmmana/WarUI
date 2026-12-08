import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { parseCsv } from './csv-import.js';
import {
  inferColumnTypes,
  parseDateWithFormat,
  parseNumberWithSeparators,
} from './type-inference.js';
import {
  validateImport,
  type ValidatedImportColumn,
} from './import-validation.js';

const infer = (
  csv: string,
  options: Parameters<typeof inferColumnTypes>[1] = {},
) => inferColumnTypes(parseCsv(csv, { delimiter: ',' }), options);

it('AC1: detects numbers, dates with format, booleans and text', () => {
  const r = infer(
    'n,d,b,t\n1,2026-01-31,true,hello\n2.5,2026-02-01,false,world\n3,2026-03-09,true,again\n',
  );
  expect(r.hasHeader).toBe(true);
  expect(r.columns.map((c) => c.type)).toEqual([
    'number',
    'date',
    'boolean',
    'string',
  ]);
  expect(r.columns[1]).toMatchObject({ format: 'YYYY-MM-DD' });
  expect(r.columns[0]?.confidenceLabel).toBe('high');
  expect(r.columns[0]?.sampleCount).toBe(3);
});

it('detects day-first and month-first dates by locale', () => {
  const csv = 'd\n13/01/2026\n02/02/2026\n25/12/2026\n';
  expect(infer(csv).columns[0]?.format).toBe('DD/MM/YYYY');
  const us = 'd\n01/13/2026\n02/02/2026\n12/25/2026\n';
  expect(infer(us).columns[0]?.format).toBe('MM/DD/YYYY');
  const ambiguous = infer('d\n01/02/2026\n03/04/2026\n05/06/2026\n', {
    locales: ['en-US'],
  }).columns[0];
  expect(ambiguous).toMatchObject({ format: 'MM/DD/YYYY', ambiguous: true });
  expect(
    infer('d\n01/02/2026\n03/04/2026\n05/06/2026\n', { locales: ['es-ES'] })
      .columns[0]?.format,
  ).toBe('DD/MM/YYYY');
  expect(parseDateWithFormat('30/02/2026', 'DD/MM/YYYY')).toBeUndefined();
});

it('reads multilingual booleans and 0/1 only for whole columns', () => {
  for (const [words, family] of [
    ['yes\nno\nyes', 'yes/no'],
    ['sí\nno\nsi', 'si/no'],
    ['ja\nnein\nja', 'ja/nein'],
    ['oui\nnon\noui', 'oui/non'],
    ['Y\nN\nY', 'y/n'],
  ] as const) {
    expect(infer(`b\n${words}\n`).columns[0]).toMatchObject({
      type: 'boolean',
      format: family,
    });
  }
  expect(infer('b\n1\n0\n1\n').columns[0]).toMatchObject({
    type: 'boolean',
    format: '1/0',
  });
  expect(infer('b\n1\n0\n5\n').columns[0]?.type).toBe('number');
});

it('edge: locale decimals, leading zeros, empty and mixed columns', () => {
  const de = infer('a\n"1.234,56"\n"7,5"\n"1.000,00"\n', { locales: ['de-DE'] })
    .columns[0];
  expect(de).toMatchObject({
    type: 'number',
    decimalSeparator: ',',
    groupingSeparator: '.',
  });
  expect(parseNumberWithSeparators('1.234,56', ',', '.')).toBe(1234.56);
  expect(
    infer('a\n"1.234,56"\n', { locales: ['en-US'] }).columns[0]?.type,
  ).toBe('string');
  const zip = infer('zip\n00123\n01234\n90210\n').columns[0];
  expect(zip).toMatchObject({ type: 'string' });
  expect(zip?.note).toContain('Leading zeros');
  const empty = infer('a,b\n,x\n,y\n').columns[0];
  expect(empty).toMatchObject({ type: 'string', sampleCount: 0 });
  expect(empty?.confidenceLabel).toBe('low');
  const mixed = infer('a\n1\n2\n3\nfoo\nbar\n').columns[0];
  expect(mixed).toMatchObject({
    type: 'string',
    mismatches: 2,
    mismatchRatio: 0.4,
  });
});

it('detects the header row when hasHeader is undefined', () => {
  const rows = [
    ['name', 'age'],
    ['Ann', '31'],
    ['Bo', '45'],
  ];
  expect(inferColumnTypes(rows).hasHeader).toBe(true);
  expect(inferColumnTypes(rows).columns[1]).toMatchObject({
    header: 'age',
    type: 'number',
  });
  const noHeader = inferColumnTypes([
    ['Ann', '31'],
    ['Bo', '45'],
  ]);
  expect(noHeader.hasHeader).toBe(false);
  expect(noHeader.columns[0]?.header).toBe('Column 1');
  expect(inferColumnTypes(rows, { hasHeader: false }).columns[1]?.type).toBe(
    'string',
  );
});

it('respects sampleSize', () => {
  const rows = [['n'], ...Array.from({ length: 10 }, () => ['1']), ['x']];
  expect(inferColumnTypes(rows, { sampleSize: 10 }).columns[0]?.type).toBe(
    'number',
  );
  expect(inferColumnTypes(rows).columns[0]?.type).toBe('number');
  expect(
    inferColumnTypes(rows, { sampleSize: 100 }).columns[0]?.mismatches,
  ).toBe(1);
});

const columns: ValidatedImportColumn[] = [
  { id: 'when', header: 'when' },
  { id: 'amount', header: 'amount' },
  { id: 'ok', header: 'ok' },
  { id: 'code', header: 'code' },
];
const file =
  'when,amount,ok,code\n25/12/2026,"1.234,50",sí,00123\n26/12/2026,"2,5",no,00456\n27/12/2026,"9,99",si,00789\n';

it('AC2: the user can override a proposed type before loading', async () => {
  const base = {
    format: 'csv',
    file,
    inferTypes: { locales: ['de-DE'] },
  } as const;
  const proposed = await validateImport(columns, {
    ...base,
    onInvalid: 'importWithErrors',
  });
  expect(proposed.getInferredTypes()?.columns.map((c) => c.type)).toEqual([
    'date',
    'number',
    'boolean',
    'string',
  ]);
  expect(proposed.rows[0]).toMatchObject({
    amount: 1234.5,
    ok: true,
    code: '00123',
  });
  expect((proposed.rows[0]?.when as Date).toISOString()).toBe(
    '2026-12-25T00:00:00.000Z',
  );
  const overridden = await validateImport(columns, {
    ...base,
    onInvalid: 'importWithErrors',
    inferTypes: {
      locales: ['de-DE'],
      overrides: { amount: { type: 'string' } },
    },
  });
  expect(overridden.rows[0]?.amount).toBe('1.234,50');
});

it('AC3: values that do not match the final type are reported', async () => {
  const good = Array.from(
    { length: 10 },
    (_, i) => `${String(i + 10)}/12/2026,"${i},5",yes,00${i}`,
  ).join('\n');
  const bad = `when,amount,ok,code\n${good}\n31/02/2026,abc,maybe,0099\n`;
  const result = await validateImport(columns, {
    format: 'csv',
    file: bad,
    onInvalid: 'importWithErrors',
    inferTypes: { locales: ['de-DE'] },
  });
  expect(result.getInferredTypes()?.columns.map((c) => c.type)).toEqual([
    'date',
    'number',
    'boolean',
    'string',
  ]);
  const report = result.getImportReport();
  expect(report.invalidCount).toBe(1);
  expect(report.errors.map((e) => `${e.line}:${e.column}`)).toEqual([
    '12:when',
    '12:amount',
    '12:ok',
  ]);
  // A user override forces a type even when inference chose text.
  const mixed = 'when\n25/12/2026\n31/02/2026\nabc\n';
  const forced = await validateImport([{ id: 'when', header: 'when' }], {
    format: 'csv',
    file: mixed,
    onInvalid: 'importWithErrors',
    inferTypes: { overrides: { when: { type: 'date', format: 'DD/MM/YYYY' } } },
  });
  expect(forced.getImportReport().errors.map((e) => e.line)).toEqual([3, 4]);
});

it('explicit importType wins over the proposal; typesInferred callback fires', async () => {
  const callback = vi.fn();
  const result = await validateImport(
    [{ id: 'amount', header: 'amount', importType: 'string' }],
    {
      format: 'csv',
      file: 'amount\n1\n2\n3\n',
      inferTypes: { typesInferred: callback },
    },
  );
  expect(result.rows[0]?.amount).toBe('1');
  expect(callback).toHaveBeenCalledOnce();
});

it('createGrid.inferColumnTypes emits typesInferred', () => {
  const grid = createGrid({ rows: [], columns: [{ id: 'a', field: 'a' }] });
  const listener = vi.fn();
  grid.on('typesInferred', listener);
  const inference = grid.inferColumnTypes([['n'], ['1'], ['2'], ['3']]);
  expect(listener).toHaveBeenCalledWith(
    expect.objectContaining({ source: 'grid', hasHeader: true }),
  );
  expect(inference.columns[0]?.type).toBe('number');
  grid.dispose();
});
