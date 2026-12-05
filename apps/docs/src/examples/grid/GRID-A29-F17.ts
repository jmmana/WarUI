import { createSensitiveColumns } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const sensitive = createSensitiveColumns({
  columns: [
    { id: 'ssn', sensitive: true, label: 'national ID', revealMode: 'per-cell' },
    { id: 'email', sensitive: true, maskFormatter: (v) => '***' + String(v).slice(-4) },
  ],
  revealTimeoutMs: 30000,
  onSensitiveReveal: (event) => audit(event.rowId, event.columnId),
});
sensitive.renderCell(cell, rowId, 'ssn', rawValue, 'Ada');
const columns = sensitive.exportColumns(allColumns, { includeSensitive: false });`;

const customers = [
  { id: 'c1', name: 'Ada', ssn: '900-00-0001', email: 'ada@example.test' },
  { id: 'c2', name: 'Grace', ssn: '900-00-0002', email: 'grace@example.test' },
  { id: 'c3', name: 'Linus', ssn: '900-00-0003', email: 'linus@example.test' },
] as const;
type Customer = (typeof customers)[number];
const fields = ['name', 'ssn', 'email'] as const;
const headers: Record<(typeof fields)[number], string> = {
  name: 'Name',
  ssn: 'National ID',
  email: 'Email',
};

export default {
  featureId: 'GRID-A29-F17',
  title: 'Sensitive column masking and export exclusion',
  description:
    'Sensitive columns show a mask, need an explicit reveal per cell, and are left out of export, clipboard, persistence and print by default.',
  expectedBehavior:
    'Values display masked and the raw text is not in the page until revealed. Reveal shows one value and logs an event. The export preview omits sensitive columns unless included.',
  controls: [
    {
      name: 'revealMode',
      label: 'Reveal mode',
      type: 'select',
      default: 'per-cell',
      options: [
        { label: 'Per cell', value: 'per-cell' },
        { label: 'Whole column', value: 'column' },
        { label: 'None', value: 'none' },
      ],
    },
    {
      name: 'includeSensitive',
      label: 'Include sensitive columns in export',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createSensitiveColumns',
      description: 'Masks cells, controls reveal and filters export columns.',
    },
    {
      kind: 'Property',
      name: 'columns[].sensitive',
      description: 'Marks a column as masked and excluded by default.',
    },
    {
      kind: 'Property',
      name: 'columns[].maskFormatter',
      description: 'Custom mask. It decides exactly what leaks.',
    },
    {
      kind: 'Property',
      name: 'columns[].revealMode',
      description: "'none', 'per-cell' or 'column'.",
    },
    {
      kind: 'Event',
      name: 'onSensitiveReveal',
      description: 'Audit hook. Return false or call deny() to refuse.',
    },
    {
      kind: 'Property',
      name: 'exportOptions.includeSensitive',
      description: 'Default false. Set true to export raw values.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const mode = String(values.revealMode) as 'none' | 'per-cell' | 'column';
    const includeSensitive = values.includeSensitive === true;
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Reveal audit log');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const sensitive = createSensitiveColumns({
      columns: [
        { id: 'ssn', sensitive: true, label: 'national ID', revealMode: mode },
        {
          id: 'email',
          sensitive: true,
          label: 'email',
          revealMode: mode,
          maskFormatter: (v) => `***${String(v).slice(-4)}`,
        },
      ],
      revealTimeoutMs: 15_000,
      statusElement: status,
      onSensitiveReveal(event) {
        const li = doc.createElement('li');
        li.textContent = `Revealed ${event.columnId}${event.rowId ? ` for row ${event.rowId}` : ' for the whole column'}`;
        log.append(li);
      },
    });

    const table = doc.createElement('table');
    const caption = doc.createElement('caption');
    caption.textContent = 'Customers';
    const thead = doc.createElement('thead');
    const headRow = doc.createElement('tr');
    for (const f of fields) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = headers[f];
      headRow.append(th);
    }
    thead.append(headRow);
    const tbody = doc.createElement('tbody');
    for (const c of customers) {
      const tr = doc.createElement('tr');
      for (const f of fields) {
        const td = doc.createElement('td');
        sensitive.renderCell(td, c.id, f, c[f], c.name);
        tr.append(td);
      }
      tbody.append(tr);
    }
    table.append(caption, thead, tbody);

    const preview = doc.createElement('pre');
    preview.setAttribute('aria-label', 'Export and copy preview');
    const csv = () => {
      const cols = sensitive.exportColumns(
        fields.map((id) => ({ id })),
        { includeSensitive },
      );
      const line = (cells: string[]) => cells.join(',');
      return [
        line(cols.map((c) => headers[c.id as keyof typeof headers])),
        ...customers.map((r: Customer) =>
          line(
            cols.map((c) =>
              String(
                sensitive.exportValue(c.id, r[c.id as keyof Customer], {
                  includeSensitive,
                }),
              ),
            ),
          ),
        ),
      ].join('\n');
    };
    const copy = doc.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy selection';
    copy.addEventListener('click', () => {
      preview.textContent = csv();
      status.textContent = includeSensitive
        ? 'Copied with sensitive columns'
        : 'Copied without sensitive columns';
    });
    preview.textContent = csv();
    const logHeading = doc.createElement('h3');
    logHeading.textContent = 'Reveal audit log';
    host.append(table, copy, preview, logHeading, log, status);
  },
} satisfies Example;
