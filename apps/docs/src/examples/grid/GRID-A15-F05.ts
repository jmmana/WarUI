import {
  createCellEditing,
  createCellValidation,
  type CellValidation,
  createGrid,
  createRowValidation,
  type RowValidatorFn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo, validatedEditing } from './_demo/index.js';

interface Project {
  id: number;
  name: string;
  start: string;
  end: string;
  phone: string;
  email: string;
}

const source = `const rows = createRowValidation(grid, cells, {
  rowValidators: [endAfterStart],
  getRowId: (row) => row.id,
});
rows.getRowErrors('1');`;

const fields = ['start', 'end', 'phone', 'email'] as const;
const labels = {
  start: 'Start date',
  end: 'End date',
  phone: 'Phone',
  email: 'Email',
};

export default {
  featureId: 'GRID-A15-F05',
  title: 'Row-level cross-field validators',
  description:
    'Edit dates, phone and email. Row validators see the whole row and mark the listed cells.',
  expectedBehavior:
    'Editing either date re-runs the row validator. The error highlights both fields. Fixing either field clears the error from both.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'rowValidators',
      description: 'Validators that receive the whole row.',
    },
    {
      kind: 'Type',
      name: 'RowValidatorFn',
      description: 'Returns null or row errors with optional fields.',
    },
    {
      kind: 'Event',
      name: 'rowValidationChange',
      description: 'Fires with rowId and errors.',
    },
    {
      kind: 'Method',
      name: 'getRowErrors',
      description: 'Row errors of a row.',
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
    let dates = true;
    let contact = true;
    let indicator = true;
    let cells: CellValidation;
    let status: HTMLOutputElement | undefined;
    let current: { refresh(): void } | undefined;
    let rows: ReturnType<typeof createRowValidation<Project>>;

    const setup = () => {
      const grid = createGrid<Project>({
        batching: 'sync',
        rows: [
          {
            id: 1,
            name: 'Alpha',
            start: '2024-03-01',
            end: '2024-04-01',
            phone: '555',
            email: '',
          },
          {
            id: 2,
            name: 'Beta',
            start: '2024-01-01',
            end: '2024-02-01',
            phone: '',
            email: '',
          },
        ],
        columns: [
          { id: 'name', field: 'name', header: 'Project', width: 150 },
          ...fields.map((f) => ({
            id: f,
            field: f,
            header: labels[f],
            width: 130,
          })),
          { id: 'note', header: 'Row error', width: 260 },
        ],
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
      });
      const validators: RowValidatorFn<Project>[] = [];
      if (dates)
        validators.push((r) =>
          r.end < r.start
            ? {
                key: 'dateOrder',
                message: 'End date must be after start date',
                fields: ['start', 'end'],
              }
            : null,
        );
      if (contact)
        validators.push((r) =>
          !r.phone.trim() && !r.email.trim()
            ? {
                key: 'contact',
                message: 'Phone or email is required',
                fields: ['phone', 'email'],
              }
            : null,
        );
      cells = createCellValidation(grid, {
        columns: fields.map((id) => ({ id })),
        getRowId: (row) => row.id,
      });
      rows = createRowValidation(grid, cells, {
        rowValidators: validators,
        getRowId: (row) => row.id,
        onRowValidationChange() {
          summary();
          current?.refresh();
        },
      });
      return grid;
    };
    const summary = () => {
      if (status)
        status.value = `${rows.getInvalidRowCount()} invalid rows`;
    };

    const demo: ReturnType<typeof mountGridDemo<Project>> =
      mountGridDemo<Project>(target, {
        grid: setup(),
        label: 'Projects',
        height: 220,
        selection: 'none',
        editable: [...fields],
        createEditing: (g) =>
          validatedEditing(
            createCellEditing(g, {
              columns: fields.map((id) => ({ id, editable: true })),
            }),
            () => cells,
          ),
        renderCell(cell, row, columnId, value) {
          const rowId = String(row.id);
          const owner = cell.parentElement;
          if (columnId === 'name') {
            const aria = rows.getRowAria(rowId);
            cell.textContent = String(value);
            owner?.setAttribute('aria-invalid', String(aria.invalid));
            if (aria.describedBy)
              owner?.setAttribute('aria-describedby', aria.describedBy);
            if (aria.invalid && indicator) {
              const icon = doc.createElement('span');
              icon.setAttribute('aria-hidden', 'true');
              icon.className = 'is-negative';
              icon.textContent = ' \u26a0';
              cell.append(icon);
            }
            return true;
          }
          if (columnId === 'note') {
            cell.id = rows.getErrorId(rowId);
            cell.textContent = rows.getRowAria(rowId).description;
            return true;
          }
          cell.textContent = String(value);
          owner?.setAttribute(
            'aria-invalid',
            String(rows.getCellRowErrors(rowId, columnId).length > 0),
          );
          return true;
        },
      });
    current = demo;
    status = demo.output('Row validation status', '', 'Validation');
    summary();

    const rebuild = () => {
      const old = demo.grid;
      demo.setGrid(setup());
      old.dispose();
      summary();
    };
    demo.toggle('Date order rule', dates, (on) => {
      dates = on;
      rebuild();
    });
    demo.toggle('Contact required rule', contact, (on) => {
      contact = on;
      rebuild();
    });
    demo.toggle('Row header indicator', indicator, (on) => {
      indicator = on;
      demo.refresh();
    });
  },
} satisfies Example;
