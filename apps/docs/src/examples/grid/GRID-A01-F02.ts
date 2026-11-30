import { createGrid, type ColumnDef } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const orders = [
  { id: 'W-100', customer: 'Anika', item: 'Pencil', quantity: 3, price: 4 },
  { id: 'W-101', customer: 'Mateo', item: 'Notebook', quantity: 2, price: 9 },
];
type Order = (typeof orders)[number];
const columns: readonly ColumnDef<Order>[] = [
  { id: 'Order', field: 'id' },
  { id: 'Customer', field: 'customer' },
  { id: 'Item', field: 'item' },
  { id: 'Quantity', field: 'quantity' },
  { id: 'Price', field: 'price' },
];
const source = `import { createGrid, type ColumnDef } from '@warlockcode/warui-core';

type Order = { id: string; price: number };
const columns: ColumnDef<Order>[] = [
  { id: 'order', field: 'id' },
  { id: 'display-price', field: 'price', valueGetter: row => row.price.toFixed(2) },
];
const grid = createGrid({ rows: [{ id: 'W-100', price: 4 }], columns, strict: true });
`;

export default {
  featureId: 'GRID-A01-F02',
  title: 'Typed grid column definitions',
  description:
    'Edit column definitions. A valueGetter takes precedence over field lookup in TypeScript.',
  expectedBehavior:
    'A valid configuration updates the table. Invalid changes show a path and preserve the last valid table.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Type',
      name: 'GridOptions<TRow>',
      description:
        'Accepts typed rows, column definitions and a strict validation flag.',
    },
    {
      kind: 'Type',
      name: 'ColumnDef<TRow>',
      description: 'Requires a unique id and accepts a field or a valueGetter.',
    },
    {
      kind: 'Field',
      name: 'field',
      description: 'Reads a top-level field when no getter is supplied.',
      type: 'Extract<keyof TRow, string>',
    },
    {
      kind: 'Field',
      name: 'valueGetter',
      description: 'Overrides field lookup and can compute a nested value.',
      type: '(row: TRow) => unknown',
    },
    {
      kind: 'Method',
      name: 'getColumns',
      description: 'Returns immutable column definitions.',
      type: '() => readonly ColumnDef<TRow>[]',
    },
    {
      kind: 'Error',
      name: 'GridConfigError',
      description: 'Includes a path for an invalid configuration.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const editor = doc.createElement('textarea');
    editor.value = JSON.stringify(columns, null, 2);
    editor.rows = 9;
    editor.setAttribute('aria-describedby', 'column-error');
    const label = doc.createElement('label');
    label.append('Column definitions (JSON) ', editor);
    const strict = doc.createElement('input');
    strict.type = 'checkbox';
    strict.checked = true;
    const mode = doc.createElement('label');
    mode.append(strict, ' Strict validation');
    const error = doc.createElement('p');
    error.id = 'column-error';
    error.setAttribute('role', 'alert');
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Orders';

    const apply = () => {
      const warnings: string[] = [];
      try {
        const definitions = JSON.parse(
          editor.value,
        ) as readonly ColumnDef<Order>[];
        const grid = createGrid({
          rows: orders,
          columns: definitions,
          strict: strict.checked,
          onWarning: (message) => warnings.push(message),
        });
        const header = doc.createElement('thead');
        const heading = header.insertRow();
        for (const column of grid.getColumns()) {
          const cell = doc.createElement('th');
          cell.scope = 'col';
          cell.textContent = column.id;
          heading.append(cell);
        }
        const body = doc.createElement('tbody');
        for (const row of grid.getVisibleRows()) {
          const tr = body.insertRow();
          for (const column of grid.getColumns()) {
            tr.insertCell().textContent = String(
              grid.getCellValue(row, column.id) ?? '',
            );
          }
        }
        grid.dispose();
        table.tHead?.remove();
        table.tBodies[0]?.remove();
        table.append(header, body);
        error.textContent = warnings.join(' ');
        editor.removeAttribute('aria-invalid');
      } catch (problem) {
        error.textContent =
          problem instanceof Error
            ? `${problem.name}: ${problem.message}`
            : String(problem);
        editor.setAttribute('aria-invalid', 'true');
      }
    };

    target.append(label, mode, action(doc, 'Apply', apply), error, table);
    apply();
  },
} satisfies Example;
