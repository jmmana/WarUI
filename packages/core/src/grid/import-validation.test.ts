import { expect, it, vi } from 'vitest';
import {
  importReportCsv,
  validateImport,
  type ValidatedImportColumn,
} from './import-validation.js';

it('validates line numbers and types before applying each import policy', async () => {
  const columns: ValidatedImportColumn[] = [
    { id: 'id', importType: 'number', required: true, unique: true },
    {
      id: 'note',
      validate: (value) =>
        Promise.resolve(value === 'bad' ? '=review' : undefined),
    },
    { id: 'date', importType: 'date' },
  ];
  const file =
    'id,note,date\n1,"two\nlines",2026-01-01\n2,bad,2026-02-30\n1,duplicate,2026-02-01';
  const listener = vi.fn();
  const options = {
    format: 'csv',
    file,
    existingRows: [{ id: 7 }],
    importValidated: listener,
  } as const;
  const rejected = await validateImport(columns, options);
  expect(rejected.importedRows).toEqual([]);
  expect(rejected.getImportReport()).toMatchObject({
    validCount: 1,
    invalidCount: 2,
    errors: [
      { line: 4, column: 'date' },
      { line: 4, column: 'note' },
      { line: 5, column: 'id' },
    ],
  });
  expect(listener).toHaveBeenCalledWith(rejected.getImportReport());
  expect(importReportCsv(rejected.getImportReport())).toContain(`"'=review"`);
  expect(
    (await validateImport(columns, { ...options, onInvalid: 'skip' }))
      .importedRows,
  ).toEqual([{ id: 1, note: 'two\nlines', date: new Date('2026-01-01') }]);
  expect(
    (
      await validateImport(columns, {
        ...options,
        onInvalid: 'importWithErrors',
      })
    ).importedRows,
  ).toHaveLength(3);
});
