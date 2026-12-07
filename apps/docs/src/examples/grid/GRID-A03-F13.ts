import type { Example } from '../../lib/examples.js';
import {
  createCellEditing,
  createGrid,
  createValueSetters,
  type GridApi,
  type SetValueRejection,
} from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

interface Person {
  id: string;
  firstName: string;
  lastName: string;
  salary: number;
}

const source = `const setters = createValueSetters(grid, {
  columns: [
    { id: 'salary', field: 'salary', valueParser: ({ newValue }) => Number(String(newValue).replace(/,/g, '')) },
  ],
  onCellValueChanged: (e) => console.log(e),
});
setters.setDataValue('p1', 'salary', '1,200');`;

export default {
  featureId: 'GRID-A03-F13',
  title: 'Value setters and parsers',
  description:
    'A valueParser converts input and a valueSetter writes it back, returning whether a change occurred.',
  expectedBehavior:
    'Editing Full name updates firstName and lastName. Entering 1,200 in salary parses to 1200. A rejecting setter reverts the cell and fires no change event.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'valueParser',
      description: 'Converts raw input to a typed value before the setter.',
    },
    {
      kind: 'Property',
      name: 'valueSetter',
      description:
        'Writes the value into a draft row and returns whether it changed.',
    },
    {
      kind: 'Method',
      name: 'setDataValue',
      description: 'Runs the same parser and setter pipeline from code.',
    },
    {
      kind: 'Event',
      name: 'onCellValueChanged',
      description: 'Carries oldValue, newValue, colId, row id and source.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let reject = false;
    const rows: Person[] = [
      { id: 'p1', firstName: 'Ada', lastName: 'Lovelace', salary: 1000 },
      { id: 'p2', firstName: 'Alan', lastName: 'Turing', salary: 1100 },
    ];
    const grid = createGrid<Person>({
      batching: 'sync',
      development: false,
      rows,
      columns: [
        {
          id: 'fullName',
          header: 'Full name',
          // Marks the column editable; the value setter below does the write.
          field: 'fullName' as keyof Person & string,
          width: 200,
          valueGetter: (r) => `${r.firstName} ${r.lastName}`,
        },
        { id: 'salary', field: 'salary', header: 'Salary', width: 120 },
        {
          id: 'firstName',
          field: 'firstName',
          header: 'First name',
          width: 140,
        },
        { id: 'lastName', field: 'lastName', header: 'Last name', width: 160 },
      ],
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
    });
    const events: string[] = [];
    let log: HTMLOutputElement | undefined;
    let live: HTMLOutputElement | undefined;
    const setters = createValueSetters(grid, {
      columns: [
        {
          id: 'fullName',
          valueParser: ({ newValue }) => String(newValue).trim(),
          valueSetter: ({ newValue, data }) => {
            if (reject) return false;
            const [first = '', ...last] = String(newValue).split(' ');
            data.firstName = first;
            data.lastName = last.join(' ');
            return true;
          },
        },
        {
          id: 'salary',
          field: 'salary',
          valueParser: ({ newValue }) =>
            Number(String(newValue).replace(/,/g, '')),
        },
      ],
      onCellValueChanged: (e) => {
        events.push(
          `${e.rowId}.${e.colId}: ${String(e.oldValue)} -> ${String(e.newValue)}`,
        );
        if (log) log.value = events.join(' | ');
      },
      onRejected: (e: { reason: SetValueRejection; message: string }) => {
        if (live) live.value = e.message;
      },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'People',
      height: 240,
      selection: 'none',
      editable: ['fullName', 'salary'],
      createEditing: (g: GridApi<Person>) => {
        const inner = createCellEditing(g, {
          columns: [
            { id: 'fullName', editable: true },
            { id: 'salary', editable: true },
          ],
        });
        return {
          ...inner,
          stopEditing(cancel = false) {
            const state = inner.getEditingCell();
            if (cancel || !state) return inner.stopEditing(cancel);
            if (live) live.value = '';
            const text = state.value;
            inner.stopEditing(true);
            setters.setDataValue(state.rowId, state.columnId, text, 'edit');
            demo.refresh();
            return true;
          },
        };
      },
    });
    log = demo.output('Change log', '', 'Change log');
    live = demo.output('Rejected edit', '', 'Rejected edit');
    live.setAttribute('aria-live', 'polite');
    demo.toggle('Setter rejects changes', false, (on) => {
      reject = on;
    });
  },
} satisfies Example;
