import type { Example } from '../../lib/examples.js';
import {
  createComputedColumns,
  createGrid,
  createValueSetters,
} from '@warlockcode/warui-core';

interface Line {
  id: string;
  qty: number;
  price: number;
}

const make = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
  label?: string,
) => {
  const el = doc.createElement(tag);
  if (text) el.textContent = text;
  if (label) el.setAttribute('aria-label', label);
  return el;
};
const status = (doc: Document, label: string) => {
  const p = make(doc, 'p', '', label);
  p.setAttribute('role', 'status');
  return p;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};

const source = `const computed = createComputedColumns({
  sourceColumnIds: ['qty', 'price'],
  columns: [
    { id: 'sub', dependsOn: ['qty', 'price'], valueGetter: ({ data }) => data.qty * data.price },
    { id: 'tax', dependsOn: ['sub'], valueGetter: ({ getValue }) => getValue('sub') * 0.1 },
  ],
});
computed.getDependents(['qty']); // ['sub', 'tax']`;

export default {
  featureId: 'GRID-A03-F14',
  title: 'Computed columns with declared dependencies',
  description:
    'dependsOn lets a change refresh only the dependent computed cells, in topological order.',
  expectedBehavior:
    'Editing qty recomputes Subtotal, then Tax, then Total in the same row only. With declarations off the computed cells go stale.',
  controls: [
    {
      name: 'declared',
      label: 'dependsOn declarations on',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'dependsOn',
      description: 'Column ids a computed column reads.',
    },
    {
      kind: 'Property',
      name: 'valueGetter',
      description: 'Computes the value from the row and other columns.',
    },
    {
      kind: 'Event',
      name: 'onCellValueChanged',
      description: 'Lists the refreshed dependent columns.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const grid = createGrid<Line>({
      batching: 'sync',
      development: false,
      rows: [
        { id: 'l1', qty: 2, price: 10 },
        { id: 'l2', qty: 1, price: 5 },
      ],
      columns: [
        { id: 'qty', field: 'qty' },
        { id: 'price', field: 'price' },
      ],
      getRowId: (r) => r.id,
    });
    const computed = createComputedColumns<Line>({
      sourceColumnIds: ['qty', 'price'],
      columns: [
        {
          id: 'sub',
          dependsOn: ['qty', 'price'],
          valueGetter: ({ data }) => data.qty * data.price,
        },
        {
          id: 'tax',
          dependsOn: ['sub'],
          valueGetter: ({ getValue }) => (getValue('sub') as number) * 0.1,
        },
        {
          id: 'total',
          dependsOn: ['sub', 'tax'],
          valueGetter: ({ getValue }) =>
            (getValue('sub') as number) + (getValue('tax') as number),
        },
      ],
    });
    computed.setEnabled(values['declared'] !== false);
    const refreshed = status(doc, 'Recomputed columns');
    const shown = new Map<string, Record<string, unknown>>();
    const setters = createValueSetters(grid, {
      columns: [
        { id: 'qty', field: 'qty' },
        { id: 'price', field: 'price' },
      ],
      computed,
      onCellValueChanged: (e) => {
        refreshed.textContent = `Recomputed: ${e.refreshedColumnIds.join(', ') || 'none'}`;
        if (e.refreshedColumnIds.length) {
          const row = grid.getRowNode(e.rowId)?.data;
          if (row)
            shown.set(e.rowId, {
              ...shown.get(e.rowId),
              ...computed.computeRow(row, e.refreshedColumnIds),
            });
        }
      },
    });
    const table = make(doc, 'table', '', 'Invoice');
    const body = make(doc, 'tbody');
    table.append(body);
    const render = () => {
      body.replaceChildren(
        ...grid.getState().rows.map((row) => {
          const tr = make(doc, 'tr');
          if (!shown.has(row.id))
            shown.set(
              row.id,
              computed.computeRow(row, ['sub', 'tax', 'total']),
            );
          const cur = shown.get(row.id) ?? {};
          const input = (col: 'qty' | 'price') => {
            const td = make(doc, 'td');
            const i = make(doc, 'input', '', `${col} ${row.id}`);
            i.value = String(row[col]);
            i.addEventListener('change', () => {
              setters.setDataValue(row.id, col, Number(i.value), 'edit');
              render();
            });
            td.append(i);
            return td;
          };
          const out = (col: string) => {
            const td = make(doc, 'td', String(cur[col]));
            td.setAttribute('aria-label', `${col} ${row.id}`);
            return td;
          };
          tr.append(
            input('qty'),
            input('price'),
            out('sub'),
            out('tax'),
            out('total'),
          );
          return tr;
        }),
      );
    };
    target.append(table, refreshed);
    render();
  },
} satisfies Example;
