import {
  createCellValidation,
  createGrid,
  createRowValidation,
  type RowValidatorFn,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'dates',
      label: 'Date order rule',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'contact',
      label: 'Contact required rule',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'indicator',
      label: 'Row header indicator',
      type: 'checkbox',
      default: true,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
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
        { id: 'name', field: 'name' },
        ...fields.map((f) => ({ id: f, field: f })),
      ],
      getRowId: (row) => row.id,
    });
    const validators: RowValidatorFn<Project>[] = [];
    if (values.dates)
      validators.push((r) =>
        r.end < r.start
          ? {
              key: 'dateOrder',
              message: 'End date must be after start date',
              fields: ['start', 'end'],
            }
          : null,
      );
    if (values.contact)
      validators.push((r) =>
        !r.phone.trim() && !r.email.trim()
          ? {
              key: 'contact',
              message: 'Phone or email is required',
              fields: ['phone', 'email'],
            }
          : null,
      );
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Row validation status');
    const inputs = new Map<string, HTMLInputElement>();
    const heads = new Map<string, HTMLElement>();
    const notes = new Map<string, HTMLElement>();
    const cells = createCellValidation(grid, {
      columns: fields.map((id) => ({ id })),
      getRowId: (row) => row.id,
    });
    const paint = (rowId: string) => {
      const head = heads.get(rowId);
      const note = notes.get(rowId);
      if (!head || !note) return;
      const aria = rows.getRowAria(rowId);
      head.setAttribute('aria-invalid', String(aria.invalid));
      if (aria.describedBy)
        head.setAttribute('aria-describedby', aria.describedBy);
      else head.removeAttribute('aria-describedby');
      note.textContent = aria.description;
      head.dataset.indicator = String(
        aria.invalid && values.indicator === true,
      );
      head.textContent = '';
      head.append(grid.getRowNode(rowId)?.data.name ?? '');
      if (aria.invalid && values.indicator) {
        const icon = doc.createElement('span');
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = ' \u26a0';
        head.append(icon);
      }
      for (const f of fields)
        inputs
          .get(`${rowId}:${f}`)
          ?.setAttribute(
            'aria-invalid',
            String(rows.getCellRowErrors(rowId, f).length > 0),
          );
    };
    const summary = () => {
      status.textContent = `${rows.getInvalidRowCount()} invalid rows`;
    };
    const rows = createRowValidation(grid, cells, {
      rowValidators: validators,
      getRowId: (row) => row.id,
      onRowValidationChange(event) {
        paint(event.rowId);
        summary();
      },
    });
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Projects';
    const head = table.createTHead().insertRow();
    for (const label of ['Project', ...fields.map((f) => labels[f])]) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of grid.getState().rows) {
      const rowId = String(row.id);
      const tr = body.insertRow();
      const th = doc.createElement('th');
      th.scope = 'row';
      th.textContent = row.name;
      tr.append(th);
      heads.set(rowId, th);
      for (const f of fields) {
        const input = doc.createElement('input');
        input.type = 'text';
        input.value = row[f];
        input.setAttribute('aria-label', `${labels[f]} for ${row.name}`);
        input.addEventListener('change', () => {
          cells.commit(rowId, f, input.value);
          paint(rowId);
          summary();
        });
        tr.insertCell().append(input);
        inputs.set(`${rowId}:${f}`, input);
      }
      const note = doc.createElement('span');
      note.id = rows.getErrorId(rowId);
      tr.insertCell().append(note);
      notes.set(rowId, note);
      paint(rowId);
    }
    summary();
    target.append(table, status);
  },
} satisfies Example;
