import { createGrid, createSensitiveColumns } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const sensitive = createSensitiveColumns({
  columns: [
    { id: 'ssn', sensitive: true, label: 'national ID', revealMode: 'per-cell' },
    { id: 'email', sensitive: true, maskFormatter: (v) => '***' + String(v).slice(-4) },
  ],
  revealTimeoutMs: 30000,
  onSensitiveReveal: (event) => audit(event.rowId, event.columnId),
});
sensitive.renderCell(cell, rowId, 'ssn', rawValue, 'Ada');
const columns = sensitive!.exportColumns(allColumns, { includeSensitive: false });`;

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    let mode: 'none' | 'per-cell' | 'column' = 'per-cell';
    let includeSensitive = false;

    const grid = createGrid<Customer>({
      batching: 'sync',
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
      rows: [...customers],
      columns: fields.map((id) => ({ id, field: id, header: headers[id] })),
    });
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Sensitive status');
    status.setAttribute('aria-live', 'polite');

    let sensitive: ReturnType<typeof createSensitiveColumns> | undefined;
    const demo = mountGridDemo<Customer>(target, {
      grid,
      label: 'Customers',
      height: 240,
      selection: 'none',
      editable: [],
      hideStatus: true,
      renderCell(host, row, columnId, value) {
        if (columnId !== 'ssn' && columnId !== 'email') return false;
        // Stays blank until apply() builds the masking engine: never show raw values.
        sensitive?.renderCell(host, row.id, columnId, value, row.name);
        return true;
      },
    });
    demo.box('Sensitive status').append(status);
    const log = demo.log('Reveal audit log', 'Reveal audit');
    const preview = demo.code('Export preview');
    preview.setAttribute('aria-label', 'Export and copy preview');

    const csv = () => {
      const cols = sensitive!.exportColumns(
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
                sensitive!.exportValue(c.id, r[c.id as keyof Customer], {
                  includeSensitive,
                }),
              ),
            ),
          ),
        ),
      ].join('\n');
    };
    const apply = () => {
      sensitive = createSensitiveColumns({
        columns: [
          {
            id: 'ssn',
            sensitive: true,
            label: 'national ID',
            revealMode: mode,
          },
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
          log.add(
            `Revealed ${event.columnId}${event.rowId ? ` for row ${event.rowId}` : ' for the whole column'}`,
          );
        },
      });
      log.clear();
      preview.textContent = csv();
      demo.refresh();
    };

    demo.select(
      'Reveal mode',
      [
        ['per-cell', 'Per cell'],
        ['column', 'Whole column'],
        ['none', 'None'],
      ],
      (value) => {
        mode = value as typeof mode;
        apply();
      },
      mode,
    );
    demo.toggle('Include sensitive columns in export', false, (on) => {
      includeSensitive = on;
      preview.textContent = csv();
    });
    demo.button('Copy selection', () => {
      preview.textContent = csv();
      status.value = includeSensitive
        ? 'Copied with sensitive columns'
        : 'Copied without sensitive columns';
    });
    apply();
  },
} satisfies Example;
