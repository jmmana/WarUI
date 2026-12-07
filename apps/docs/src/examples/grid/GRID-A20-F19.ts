import {
  createGrid,
  importReportCsv,
  validateImport,
  type InvalidImportPolicy,
  type ValidatedImportColumn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const columns: ValidatedImportColumn[] = [
  {
    id: 'id',
    header: 'ID',
    importType: 'number',
    required: true,
    unique: true,
  },
  { id: 'name', header: 'Product', required: true },
  { id: 'price', header: 'Price', importType: 'number', min: 0 },
];
const file =
  'id,name,price\n1,Laptop,1200\n2,Monitor,-5\n1,Headphones,55\n4,Keyboard,30';
const source = `const result = await validateImport(columns, { format: 'csv', file, onInvalid: 'skip' });
grid.setRows(result.importedRows);`;

export default {
  featureId: 'GRID-A20-F19',
  title: 'Validate CSV rows before import',
  description:
    'Review invalid cells, choose an import policy and download the report.',
  expectedBehavior:
    'The report shows a negative price and duplicate ID before any rows are committed.',
  controls: [],
  api: [
    { kind: 'Method', name: 'validateImport' },
    { kind: 'Method', name: 'getImportReport' },
    { kind: 'Property', name: 'onInvalid', type: 'InvalidImportPolicy' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const doc = target.ownerDocument;
    type Preview = Record<string, unknown> & { key: string };
    let issuesFor = (_key: string, _column: string): string => '';
    const grid = createGrid<Preview>({
      batching: 'sync',
      getRowId: (row) => row.key,
      rows: [],
      columns: columns.map(({ id, header }) => ({
        id,
        header: header ?? id,
        field: id,
        width: id === 'name' ? 180 : 300,
      })),
    });
    const demo = mountGridDemo<Preview>(target, {
      grid,
      label: 'Import validation preview',
      rowId: (row) => row.key,
      renderCell(host, row, columnId, value) {
        const cell = host.parentElement;
        cell?.removeAttribute('aria-describedby');
        host.textContent = String(value ?? '');
        const message = issuesFor(row.key, columnId);
        if (!message) return true;
        const note = doc.createElement('small');
        note.id = `import-issue-${row.key}-${columnId}`;
        note.textContent = ` ${message}`;
        cell?.setAttribute('aria-invalid', 'true');
        cell?.setAttribute('aria-describedby', note.id);
        host.append(note);
        return true;
      },
    });
    const summary = demo.output('Validation summary', 'Validating', 'Report');
    const committed = demo.output('Commit result', '', 'Report');
    let policy: InvalidImportPolicy = 'reject';
    let strict = true;
    let result: Awaited<ReturnType<typeof validateImport>> | undefined;
    let token = 0;
    const run = () => {
      const current = ++token;
      result = undefined;
      committed.value = '';
      void validateImport(columns, {
        format: 'csv',
        file,
        strict,
        onInvalid: policy,
      }).then((next) => {
        if (current !== token || grid.isDisposed()) return;
        result = next;
        const report = next.getImportReport();
        summary.value = `${report.validCount} valid, ${report.invalidCount} invalid`;
        issuesFor = (key, column) =>
          report.errors
            .filter(
              (issue) => issue.line === Number(key) && issue.column === column,
            )
            .map((issue) => issue.message)
            .join(' ');
        grid.setRows(
          next.rows.map((row, index) => ({ ...row, key: String(index + 2) })),
        );
      });
    };
    demo.select(
      'Invalid row policy',
      [
        ['reject', 'Reject all'],
        ['skip', 'Import valid rows'],
        ['importWithErrors', 'Import with errors'],
      ],
      (value) => {
        policy = value as InvalidImportPolicy;
        run();
      },
    );
    demo.toggle('Strict coercion', strict, (on) => {
      strict = on;
      run();
    });
    demo.button(
      'Commit import',
      () => {
        if (result)
          committed.value = `${result.importedRows.length} rows imported`;
      },
      { primary: true },
    );
    demo.button('Download error report', () => {
      if (!result) return;
      const url = URL.createObjectURL(
        new Blob([importReportCsv(result.getImportReport())], {
          type: 'text/csv;charset=utf-8',
        }),
      );
      const link = doc.createElement('a');
      link.href = url;
      link.download = 'import-errors.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    });
    run();
  },
} satisfies Example;
