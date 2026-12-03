import { createGrid, type ColumnDef } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const row = {
  id: 1,
  customer: 'Ada',
  amount: 100,
  city: 'Bogotá',
  status: 'Paid',
  date: '2026-12-01',
  agent: 'Lin',
  note: 'Priority',
};
const columns: ColumnDef<typeof row>[] = [
  { id: 'selection', utility: 'selection' },
  ...(
    [
      'id',
      'customer',
      'amount',
      'city',
      'status',
      'date',
      'agent',
      'note',
    ] as const
  ).map((field) => ({
    id: field,
    field,
    hidden: field === 'agent' || field === 'note',
  })),
  { id: 'actions', utility: 'actions' },
];
const source = `grid.exportData({ format: 'csv', columns: ['id', 'customer', 'amount'] });`;

export default {
  featureId: 'GRID-A20-F04',
  title: 'Select and reorder export columns',
  description: 'Choose which order fields appear in the CSV.',
  expectedBehavior: 'CSV columns follow the checked fields in checklist order.',
  controls: [
    {
      name: 'hidden',
      label: 'Include hidden fields',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    { kind: 'Property', name: 'columns', type: 'readonly string[]' },
    { kind: 'Property', name: 'includeHiddenColumns', type: 'boolean' },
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
    const grid = createGrid({ rows: [row], columns, getRowId: ({ id }) => id });
    const list = doc.createElement('ol');
    list.setAttribute('aria-label', 'Export columns');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const fields = columns.filter(
      (column) => !column.utility && (!column.hidden || values.hidden),
    );
    const selected = new Set(fields.map((field) => field.id));
    const download = action(doc, 'Export CSV', () => {
      grid.exportData({
        format: 'csv',
        columns: fields.map(({ id }) => id).filter((id) => selected.has(id)),
      });
    });
    function draw() {
      list.replaceChildren();
      fields.forEach(({ id }, index) => {
        const item = doc.createElement('li');
        const label = doc.createElement('label');
        const check = doc.createElement('input');
        check.type = 'checkbox';
        check.checked = selected.has(id);
        check.addEventListener('change', () => {
          if (check.checked) selected.add(id);
          else selected.delete(id);
          download.disabled = selected.size === 0;
        });
        label.append(check, id);
        item.append(label);
        for (const [direction, offset] of [
          ['up', -1],
          ['down', 1],
        ] as const) {
          const move = action(doc, `Move ${id} ${direction}`, () => {
            const [field] = fields.splice(index, 1);
            if (!field) return;
            fields.splice(index + offset, 0, field);
            status.textContent = `${id} moved to position ${index + offset + 1}`;
            draw();
            list
              .querySelector<HTMLButtonElement>(
                `button[aria-label="Move ${id} ${direction}"]:not(:disabled)`,
              )
              ?.focus();
          });
          move.setAttribute('aria-label', `Move ${id} ${direction}`);
          move.disabled = index + offset < 0 || index + offset >= fields.length;
          item.append(move);
        }
        list.append(item);
      });
    }
    draw();
    target.append(list, status, download);
    return () => grid.dispose();
  },
} satisfies Example;
