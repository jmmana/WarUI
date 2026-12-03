import {
  openImportDialog,
  type CsvImportOptions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'sample',
      label: 'Sample file',
      type: 'select',
      default: ',',
      options: [
        { label: 'Comma', value: ',' },
        { label: 'Semicolon', value: ';' },
        { label: 'Tab', value: 'tab' },
        { label: 'Pipe', value: '|' },
      ],
    },
    {
      name: 'delimiter',
      label: 'Delimiter',
      type: 'select',
      default: 'auto',
      options: [
        { label: 'Auto', value: 'auto' },
        { label: 'Comma', value: ',' },
        { label: 'Semicolon', value: ';' },
        { label: 'Tab', value: 'tab' },
        { label: 'Pipe', value: '|' },
      ],
    },
    {
      name: 'autoMap',
      label: 'Auto-map columns',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'hasHeader',
      label: 'First row is a header',
      type: 'checkbox',
      default: true,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Imported contacts';
    const heading = table.createTHead().insertRow();
    for (const column of columns) {
      const header = doc.createElement('th');
      header.scope = 'col';
      header.textContent = column.header;
      heading.append(header);
    }
    const body = table.createTBody();
    const separator = values.sample === 'tab' ? '\t' : String(values.sample);
    const file = [
      ['E-mail', 'Full name'],
      ['ada@example.org', 'Ada Lovelace'],
      ['lin@example.org', 'Lin Chen'],
    ]
      .map((row) => row.join(separator))
      .join('\n');
    const delimiter = (
      values.delimiter === 'tab' ? '\t' : values.delimiter
    ) as NonNullable<CsvImportOptions['delimiter']>;
    target.append(
      action(doc, 'Import CSV', () => {
        openImportDialog(
          target,
          columns,
          {
            file,
            format: 'csv',
            delimiter,
            autoMap: values.autoMap === true,
            hasHeader: values.hasHeader === true,
          },
          ({ importedRows }) => {
            body.replaceChildren();
            for (const contact of importedRows) {
              const row = body.insertRow();
              row.insertCell().textContent = contact.email ?? '';
              row.insertCell().textContent = contact.name ?? '';
            }
          },
        );
      }),
      table,
    );
  },
} satisfies Example;
