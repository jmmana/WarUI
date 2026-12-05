import type { Example } from '../../lib/examples.js';
import {
  createGrid,
  createValueSetters,
  type SetValueRejection,
} from '@warlockcode/warui-core';

interface Person {
  id: string;
  firstName: string;
  lastName: string;
  salary: number;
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
  controls: [
    {
      name: 'reject',
      label: 'Setter rejects changes',
      type: 'checkbox',
      default: false,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const reject = () => values['reject'] === true;
    const rows: Person[] = [
      { id: 'p1', firstName: 'Ada', lastName: 'Lovelace', salary: 1000 },
      { id: 'p2', firstName: 'Alan', lastName: 'Turing', salary: 1100 },
    ];
    const grid = createGrid<Person>({
      batching: 'sync',
      development: false,
      rows,
      columns: [
        { id: 'fullName', field: 'firstName' },
        { id: 'salary', field: 'salary' },
      ],
      getRowId: (r) => r.id,
    });
    const log = status(doc, 'Change log');
    const live = status(doc, 'Rejected edit');
    live.setAttribute('aria-live', 'polite');
    const events: string[] = [];
    const setters = createValueSetters(grid, {
      columns: [
        {
          id: 'fullName',
          valueParser: ({ newValue }) => String(newValue).trim(),
          valueSetter: ({ newValue, data }) => {
            if (reject()) return false;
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
        log.textContent = events.join(' | ');
      },
      onRejected: (e: { reason: SetValueRejection; message: string }) => {
        live.textContent = e.message;
      },
    });
    const table = make(doc, 'table', '', 'People');
    const body = make(doc, 'tbody');
    table.append(body);
    const render = () => {
      body.replaceChildren(
        ...grid.getState().rows.map((row) => {
          const tr = make(doc, 'tr');
          const cell = (col: string, value: string, label: string) => {
            const td = make(doc, 'td');
            const input = make(doc, 'input', '', `${label} ${row.id}`);
            input.value = value;
            input.addEventListener('change', () => {
              live.textContent = '';
              setters.setDataValue(row.id, col, input.value, 'edit');
              render();
              body
                .querySelector<HTMLInputElement>(
                  `[aria-label="${label} ${row.id}"]`,
                )
                ?.focus();
            });
            td.append(input);
            return td;
          };
          const debug = (text: string, label: string) => {
            const td = make(doc, 'td', text);
            td.setAttribute('aria-label', `${label} ${row.id}`);
            return td;
          };
          tr.append(
            cell('fullName', `${row.firstName} ${row.lastName}`, 'Full name'),
            cell('salary', String(row.salary), 'Salary'),
            debug(row.firstName, 'First name'),
            debug(row.lastName, 'Last name'),
          );
          return tr;
        }),
      );
    };
    target.append(table, log, live);
    render();
  },
} satisfies Example;
