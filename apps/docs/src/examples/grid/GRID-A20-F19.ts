import {
  importReportCsv,
  validateImport,
  type InvalidImportPolicy,
  type ValidatedImportColumn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'policy',
      label: 'Invalid row policy',
      type: 'select',
      default: 'reject',
      options: [
        { label: 'Reject all', value: 'reject' },
        { label: 'Import valid rows', value: 'skip' },
        { label: 'Import with errors', value: 'importWithErrors' },
      ],
    },
    {
      name: 'strict',
      label: 'Strict coercion',
      type: 'checkbox',
      default: true,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const summary = doc.createElement('p');
    summary.setAttribute('role', 'status');
    const committed = doc.createElement('p');
    committed.setAttribute('role', 'status');
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Import validation preview';
    const headings = table.createTHead().insertRow();
    for (const column of columns) {
      const header = doc.createElement('th');
      header.scope = 'col';
      header.textContent = column.header ?? column.id;
      headings.append(header);
    }
    const body = table.createTBody();
    let disposed = false;
    void validateImport(columns, {
      format: 'csv',
      file,
      strict: values.strict === true,
      onInvalid: values.policy as InvalidImportPolicy,
    }).then((result) => {
      if (disposed) return;
      const report = result.getImportReport();
      summary.textContent = `${report.validCount} valid, ${report.invalidCount} invalid`;
      result.rows.forEach((row, index) => {
        const rendered = body.insertRow();
        for (const column of columns) {
          const cell = rendered.insertCell();
          cell.textContent = String(row[column.id] ?? '');
          const issues = report.errors.filter(
            ({ line, column: id }) => line === index + 2 && id === column.id,
          );
          if (issues.length) {
            const message = doc.createElement('small');
            message.id = `import-issue-${index}-${column.id}`;
            message.textContent = issues
              .map((issue) => issue.message)
              .join(' ');
            cell.setAttribute('aria-invalid', 'true');
            cell.setAttribute('aria-describedby', message.id);
            cell.append(' ', message);
          }
        }
      });
      target.append(
        action(doc, 'Commit import', () => {
          committed.textContent = `${result.importedRows.length} rows imported`;
        }),
        action(doc, 'Download error report', () => {
          const url = URL.createObjectURL(
            new Blob([importReportCsv(report)], {
              type: 'text/csv;charset=utf-8',
            }),
          );
          const link = doc.createElement('a');
          link.href = url;
          link.download = 'import-errors.csv';
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 0);
        }),
      );
    });
    target.append(summary, table, committed);
    return () => {
      disposed = true;
    };
  },
} satisfies Example;
