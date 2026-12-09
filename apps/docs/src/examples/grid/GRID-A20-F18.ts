import {
  openImportDialog,
  createGrid,
  type CsvImportOptions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeople, mountGridDemo } from './_demo/index.js';

const columns = [
  {
    id: 'email',
    header: 'Email',
    importAliases: ['E-mail'],
    importRequired: true,
  },
  { id: 'name', header: 'Name' },
];
const source = `openImportDialog(host, columns, { format: 'csv', file }, ({ importedRows }) => {
  grid.setRows(importedRows);
});`;

export default {
  featureId: 'GRID-A20-F18',
  title: 'Import CSV with column mapping',
  description: 'Preview contact data and map file headers to contact columns.',
  expectedBehavior:
    'E-mail maps automatically, and Full name can be mapped manually.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'importData',
      description: 'Parses and maps CSV without opening a dialog.',
    },
    {
      kind: 'Method',
      name: 'openImportDialog',
      description: 'Opens a modal CSV preview and mapping dialog.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = createGrid<Record<string, string>>({
      batching: 'sync',
      defaultColDef: { sortable: true },
      rows: createPeople().map(({ email, name }) => ({ email, name })),
      columns: columns.map(({ id, header }) => ({
        id,
        header,
        field: id,
        width: 280,
      })),
    });
    const demo = mountGridDemo(target, { grid, label: 'Imported contacts' });
    let sample = ',';
    let delimiter = 'auto';
    let autoMap = true;
    let hasHeader = true;
    const delimiters = [
      [',', 'Comma'],
      [';', 'Semicolon'],
      ['tab', 'Tab'],
      ['|', 'Pipe'],
    ] as const;
    demo.select('Sample file', delimiters, (value) => (sample = value));
    demo.select(
      'Delimiter',
      [['auto', 'Auto'], ...delimiters],
      (value) => (delimiter = value),
    );
    demo.toggle('Auto-map columns', autoMap, (on) => (autoMap = on));
    demo.toggle('First row is a header', hasHeader, (on) => (hasHeader = on));
    const result = demo.output('Import result', 'Nothing imported yet');
    demo.button(
      'Import CSV',
      () => {
        const separator = sample === 'tab' ? '\t' : sample;
        const file = [
          ['E-mail', 'Full name'],
          ['ada@example.org', 'Ada Lovelace'],
          ['lin@example.org', 'Lin Chen'],
        ]
          .map((row) => row.join(separator))
          .join('\n');
        openImportDialog(
          demo.root,
          columns,
          {
            file,
            format: 'csv',
            delimiter: (delimiter === 'tab' ? '\t' : delimiter) as NonNullable<
              CsvImportOptions['delimiter']
            >,
            autoMap,
            hasHeader,
          },
          ({ importedRows }) => {
            grid.setRows(
              importedRows.map((contact) => ({
                email: String(contact.email ?? ''),
                name: String(contact.name ?? ''),
              })),
            );
            result.value = `Imported ${importedRows.length} contacts`;
          },
        );
      },
      { primary: true },
    );
  },
} satisfies Example;
