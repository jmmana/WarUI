import {
  createCellValidation,
  createGrid,
  type ValidatorFn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Product {
  id: number;
  name: string;
  quantity: number | string;
}

const source = `const validation = createCellValidation(grid, {
  columns: [{ id: 'quantity', validators: [integerAtLeast(0)] }],
  getRowId: (row) => row.id,
});
validation.commit('1', 'quantity', -3);`;

const quantities = [10, 4, 7, 0, 12, 3, 9, 1, 15, 6];

export default {
  featureId: 'GRID-A15-F01',
  title: 'Synchronous cell validator',
  description:
    'Type a quantity. The validator runs on commit and keeps invalid values visible.',
  expectedBehavior:
    'Committing -3 marks the cell invalid with the error key min. Changing the minimum re-validates all cells.',
  controls: [
    {
      name: 'enabled',
      label: 'Enable validator',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'min',
      label: 'Minimum value',
      type: 'number',
      default: 0,
      min: -100,
      max: 100,
    },
    {
      name: 'keep',
      label: 'Keep invalid value',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'columns[].validators',
      description: 'Validators of a column.',
    },
    {
      kind: 'Type',
      name: 'ValidatorFn',
      description: 'Returns null or a ValidationError.',
    },
    {
      kind: 'Event',
      name: 'cellValidationChange',
      description: 'Fires with rowId, field, value and errors.',
    },
    {
      kind: 'Method',
      name: 'getCellErrors',
      description: 'Current errors of a cell.',
    },
    {
      kind: 'Method',
      name: 'validateCell',
      description: 'Validates the current value.',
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
    const min = Number(values.min);
    const validator: ValidatorFn<Product> = (value) => {
      const text = typeof value === 'string' ? value.trim() : value;
      if (text === '' || text === null || !Number.isInteger(Number(text)))
        return { key: 'integer', message: 'Enter a whole number' };
      if (Number(text) < min)
        return { key: 'min', message: `Must be at least ${min}` };
      return null;
    };
    const grid = createGrid<Product>({
      batching: 'sync',
      rows: quantities.map((quantity, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        quantity,
      })),
      columns: [
        { id: 'name', field: 'name' },
        { id: 'quantity', field: 'quantity' },
      ],
      getRowId: (row) => row.id,
    });
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Validation status');
    const inputs = new Map<string, HTMLInputElement>();
    const messages = new Map<string, HTMLElement>();
    const paint = (rowId: string) => {
      const input = inputs.get(rowId);
      const message = messages.get(rowId);
      if (!input || !message) return;
      const aria = validation.getCellAria(rowId, 'quantity');
      input.setAttribute('aria-invalid', String(aria.invalid));
      if (aria.describedBy)
        input.setAttribute('aria-describedby', aria.describedBy);
      else input.removeAttribute('aria-describedby');
      message.textContent = aria.message;
    };
    const summary = (last: string) => {
      status.textContent = `${validation.getInvalidCount()} invalid cells${last}`;
    };
    const validation = createCellValidation(grid, {
      columns: [{ id: 'quantity', validators: validator }],
      getRowId: (row) => row.id,
      enabled: values.enabled === true,
      revertOnInvalid: values.keep !== true,
      onCellValidationChange(event) {
        paint(event.rowId);
        summary(
          event.errors.length
            ? `. Last event: row ${event.rowId} ${event.field} ${event.errors.map((e) => e.key).join(', ')}`
            : `. Last event: row ${event.rowId} ${event.field} valid`,
        );
      },
    });
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Products';
    const head = table.createTHead().insertRow();
    for (const label of ['Name', 'Quantity']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of grid.getState().rows) {
      const rowId = String(row.id);
      const tr = body.insertRow();
      tr.insertCell().textContent = row.name;
      const cell = tr.insertCell();
      const input = doc.createElement('input');
      input.type = 'text';
      input.value = String(row.quantity);
      input.setAttribute('aria-label', `Quantity for ${row.name}`);
      const message = doc.createElement('span');
      message.id = validation.getErrorId(rowId, 'quantity');
      input.addEventListener('change', () => {
        const text = input.value;
        const value =
          text.trim() !== '' && Number.isFinite(Number(text))
            ? Number(text)
            : text;
        const result = validation.commit(rowId, 'quantity', value);
        if (!result.committed) {
          input.value = String(grid.getRowNode(rowId)?.data.quantity ?? '');
          summary(
            `. Last event: row ${rowId} quantity ${result.errors.map((e) => e.key).join(', ')} (reverted)`,
          );
        }
      });
      cell.append(input, message);
      inputs.set(rowId, input);
      messages.set(rowId, message);
      paint(rowId);
    }
    summary('');
    target.append(table, status);
  },
} satisfies Example;
