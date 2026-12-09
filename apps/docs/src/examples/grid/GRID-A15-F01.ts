import {
  createCellEditing,
  createCellValidation,
  createGrid,
  type ValidatorFn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
      rows: Array.from({ length: 500 }, (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        quantity: quantities[i] ?? 20 + (i % 50),
      })),
      columns: [
        { id: 'name', field: 'name', header: 'Name', width: 200 },
        { id: 'quantity', field: 'quantity', header: 'Quantity', width: 200 },
      ],
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
    });
    let status: HTMLOutputElement | undefined;
    let demoRef: ReturnType<typeof mountGridDemo<Product>> | undefined;
    const summary = (last: string) => {
      if (status)
        status.value = `${validation.getInvalidCount()} invalid cells${last}`;
    };
    const validation = createCellValidation(grid, {
      columns: [{ id: 'quantity', validators: validator }],
      getRowId: (row) => row.id,
      enabled: values.enabled === true,
      revertOnInvalid: values.keep !== true,
      onCellValidationChange(event) {
        demoRef?.refresh();
        summary(
          event.errors.length
            ? `. Last event: row ${event.rowId} ${event.field} ${event.errors.map((e) => e.key).join(', ')}`
            : `. Last event: row ${event.rowId} ${event.field} valid`,
        );
      },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Products',
      selection: 'none',
      editable: ['quantity'],
      createEditing: (g) => {
        const inner = createCellEditing(g, {
          columns: [{ id: 'quantity', editable: true }],
        });
        return {
          ...inner,
          stopEditing(cancel = false) {
            const state = inner.getEditingCell();
            if (cancel || !state) return inner.stopEditing(cancel);
            const text = state.value;
            const value =
              text.trim() !== '' && Number.isFinite(Number(text))
                ? Number(text)
                : text;
            const result = validation.commit(
              state.rowId,
              state.columnId,
              value,
            );
            inner.stopEditing(true);
            if (!result.committed)
              summary(
                `. Last event: row ${state.rowId} quantity ${result.errors.map((e) => e.key).join(', ')} (reverted)`,
              );
            return true;
          },
        };
      },
      renderCell: (cell, row, columnId, value) => {
        if (columnId !== 'quantity') return false;
        cell.textContent = String(value);
        const aria = validation.getCellAria(String(row.id), 'quantity');
        const host = cell.parentElement;
        if (aria.invalid) host?.setAttribute('aria-invalid', 'true');
        if (aria.describedBy)
          host?.setAttribute('aria-describedby', aria.describedBy);
        if (aria.message) {
          const note = cell.ownerDocument.createElement('small');
          note.id = validation.getErrorId(String(row.id), 'quantity');
          note.textContent = ` ${aria.message}`;
          cell.append(note);
        }
      },
    });
    demoRef = demo;
    status = demo.output('Validation status', '', 'Validation');
    summary('');
  },
} satisfies Example;
