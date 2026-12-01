import { createGrid, createValueSetters } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Person {
  id: number;
  firstName: string;
  lastName: string;
  salary: number | string;
}

const source = `const setters = createValueSetters(grid, {
  columns: [
    { id: 'fullName', valueSetter: ({ data, newValue }) => { /* split */ return true; } },
    { id: 'salary', field: 'salary', valueParser: ({ newValue }) => Number(String(newValue).replace(/,/g, '')) },
  ],
  onCellValueChanged: (event) => log(event),
});
setters.setDataValue('1', 'fullName', 'Grace Hopper');`;

export default {
  featureId: 'GRID-A03-F13',
  title: 'Value setters and parsers',
  description:
    'Edit cells through a parser and a setter that writes to the row data.',
  expectedBehavior:
    'Editing Full name updates firstName and lastName. Entering 1,200 in salary parses to 1200. If the setter rejects, the cell reverts and no change event fires.',
  controls: [
    {
      name: 'rejectSetter',
      label: 'Setter rejects the change',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'numericParser',
      label: 'Numeric parser on salary',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'valueParser',
      description: 'Converts raw input before the setter runs.',
    },
    {
      kind: 'Property',
      name: 'valueSetter',
      description: 'Writes the value into the row and returns true on change.',
    },
    {
      kind: 'Method',
      name: 'setDataValue',
      description: 'Runs the same parser and setter pipeline.',
    },
    {
      kind: 'Event',
      name: 'onCellValueChanged',
      description: 'Fires with oldValue, newValue, colId and row id.',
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
    const rows: Person[] = [
      { id: 1, firstName: 'Ada', lastName: 'Lovelace', salary: 1000 },
      { id: 2, firstName: 'Alan', lastName: 'Turing', salary: 2000 },
    ];
    const grid = createGrid<Person>({
      batching: 'sync',
      rows,
      getRowId: (row) => row.id,
      columns: [
        {
          id: 'fullName',
          valueGetter: (row) => `${row.firstName} ${row.lastName}`,
        },
        { id: 'salary', field: 'salary' },
        { id: 'firstName', field: 'firstName' },
        { id: 'lastName', field: 'lastName' },
      ],
    });
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Cell value changes');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-label', 'Edit result');
    const setters = createValueSetters<Person>(grid, {
      onCellValueChanged: (event) => {
        const item = doc.createElement('li');
        item.textContent = `row ${event.rowId} ${event.colId}: ${String(event.oldValue)} -> ${String(event.newValue)}`;
        log.append(item);
      },
      onEditRejected: (event) => {
        status.textContent = event.message;
      },
      columns: [
        {
          id: 'fullName',
          valueSetter: ({ data, newValue }) => {
            if (values.rejectSetter === true) return false;
            const [first, ...rest] = String(newValue).trim().split(/\s+/);
            data.firstName = first ?? '';
            data.lastName = rest.join(' ');
            return true;
          },
        },
        {
          id: 'salary',
          field: 'salary',
          ...(values.numericParser === true && {
            valueParser: ({ newValue }: { newValue: unknown }) =>
              Number(String(newValue).replace(/,/g, '')),
          }),
        },
      ],
    });
    const table = doc.createElement('table');
    table.createCaption().textContent = 'People';
    const head = table.createTHead().insertRow();
    for (const name of ['Full name', 'Salary', 'First name', 'Last name']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = name;
      head.append(th);
    }
    const body = table.createTBody();
    const refreshers: (() => void)[] = [];
    for (const row of rows) {
      const tr = body.insertRow();
      const id = String(row.id);
      const cells: [string, string][] = [
        ['fullName', 'Full name'],
        ['salary', 'Salary'],
      ];
      for (const [colId, label] of cells) {
        const input = doc.createElement('input');
        input.type = 'text';
        input.setAttribute('aria-label', `${label} of row ${id}`);
        const show = () => {
          input.value = String(grid.getCellValue(row, colId));
        };
        show();
        refreshers.push(show);
        input.addEventListener('change', () => {
          status.textContent = '';
          setters.setDataValue(id, colId, input.value);
          for (const refresh of refreshers) refresh();
        });
        tr.insertCell().append(input);
      }
      for (const colId of ['firstName', 'lastName']) {
        const cell = tr.insertCell();
        const show = () => {
          cell.textContent = String(grid.getCellValue(row, colId));
        };
        show();
        refreshers.push(show);
      }
    }
    target.append(table, status, log);
  },
} satisfies Example;
