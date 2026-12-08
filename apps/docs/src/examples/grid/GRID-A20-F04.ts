import { createGrid, type ColumnDef } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    const grid = createGrid({
      rows: [row],
      columns,
      batching: 'sync',
      getRowId: ({ id }) => String(id),
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Orders',
      editable: [],
      height: 160,
    });
    const status = demo.output('Move status', '', 'Export fields');
    const list = doc.createElement('ol');
    list.setAttribute('aria-label', 'Export columns');
    demo.box('Export fields').append(list);
    let includeHidden = false;
    let fields: ColumnDef<typeof row>[] = [];
    const selected = new Set<string>();
    const download = demo.button(
      'Export CSV',
      () => {
        grid.exportData({
          format: 'csv',
          columns: fields.map(({ id }) => id).filter((id) => selected.has(id)),
        });
      },
      { primary: true },
    );
    function rebuild() {
      fields = columns.filter(
        (column) => !column.utility && (!column.hidden || includeHidden),
      );
      selected.clear();
      for (const field of fields) selected.add(field.id);
      draw();
    }
    function draw() {
      list.replaceChildren();
      download.disabled = selected.size === 0;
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
          const move = doc.createElement('button');
          move.type = 'button';
          move.className = 'wgd-btn';
          move.textContent = direction === 'up' ? '↑' : '↓';
          move.setAttribute('aria-label', `Move ${id} ${direction}`);
          move.disabled = index + offset < 0 || index + offset >= fields.length;
          move.addEventListener('click', () => {
            const [field] = fields.splice(index, 1);
            if (!field) return;
            fields.splice(index + offset, 0, field);
            status.value = `${id} moved to position ${index + offset + 1}`;
            draw();
            list
              .querySelector<HTMLButtonElement>(
                `button[aria-label="Move ${id} ${direction}"]:not(:disabled)`,
              )
              ?.focus();
          });
          item.append(move);
        }
        list.append(item);
      });
    }
    demo.toggle('Include hidden fields', false, (on) => {
      includeHidden = on;
      rebuild();
    });
    rebuild();
  },
} satisfies Example;
