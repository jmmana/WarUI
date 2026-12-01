import { expect, it } from 'vitest';
import { importCsv, parseCsv } from './csv-import.js';

it.each([',', ';', '\t', '|'] as const)(
  'detects %j without counting delimiters inside quotes',
  (separator) => {
    const file = `\uFEFFName${separator}Notes\r\nAda${separator}"Japan,\r\n""Tokyo"""\r\nLin`;
    expect(parseCsv(file)).toEqual({
      delimiter: separator,
      headers: ['Name', 'Notes'],
      rows: [['Ada', 'Japan,\r\n"Tokyo"'], ['Lin']],
      raggedRows: [3],
      sourceLines: [2, 4],
    });
  },
);

it('decodes bytes in the requested encoding and assigns names to headerless columns', () => {
  expect(
    parseCsv(Uint8Array.of(233, 59, 49), {
      encoding: 'windows-1252',
      hasHeader: false,
      delimiter: ';',
    }),
  ).toEqual({
    delimiter: ';',
    headers: ['Column 1', 'Column 2'],
    rows: [['é', '1']],
    raggedRows: [],
    sourceLines: [1],
  });
});

it('maps aliases and explicit overrides, rejects duplicates and requires selected fields', () => {
  const columns = [
    {
      id: 'email',
      field: 'email',
      importAliases: ['E-mail'],
      importRequired: true,
    },
    { id: 'name', header: 'Name' },
  ];
  const options = {
    format: 'csv',
    file: 'E-mail,Full name,Ignored\na@example.org,Ada,x',
  } as const;
  expect(
    importCsv(columns, { ...options, mapping: { 1: 'name' } }).importedRows,
  ).toEqual([{ email: 'a@example.org', name: 'Ada' }]);
  expect(() =>
    importCsv(columns, { ...options, mapping: { 0: 'email', 1: 'email' } }),
  ).toThrow('both map to email');
  expect(() => importCsv(columns, { ...options, autoMap: false })).toThrow(
    'requires a mapping for email',
  );
});
