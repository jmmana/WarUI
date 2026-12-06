import { createValidationEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo, type Person } from './_demo/index.js';

const source = `const validation = createValidationEngine({
  validators: { age: [(v) => (v >= 0 ? undefined : 'Must be >= 0')],
                name: [async (v, { signal }) => checkUnique(v, signal)] },
  policy: 'block',
});
const result = await validation.validateCell('1', 'age', -1, row);
result.commit; // false under 'block'
await validation.validate(rows); // chunked, resolves with a summary`;

export default {
  featureId: 'GRID-A01-F17',
  title: 'Validation engine boundary',
  description:
    'A renderer-independent validation engine with cell and row validators, commit policies and async cancellation.',
  expectedBehavior:
    'Negative ages follow the selected policy. The name uniqueness check takes the chosen latency and shows a pending state; a newer edit cancels the older check. Edits made in the grid go through the same engine.',
  controls: [
    {
      name: 'policy',
      label: 'Policy',
      type: 'select',
      default: 'block',
      options: [
        { value: 'block', label: 'Block commit' },
        { value: 'commit-with-error', label: 'Commit with error' },
        { value: 'warn', label: 'Warn only' },
      ],
    },
    {
      name: 'latency',
      label: 'Async latency (ms)',
      type: 'number',
      default: 500,
      min: 0,
      max: 2000,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createValidationEngine',
      description: 'Creates the validation engine.',
    },
    {
      kind: 'Method',
      name: 'validateCell',
      description: 'Validates one proposed value.',
    },
    {
      kind: 'Method',
      name: 'validate',
      description: 'Validates all rows in chunks and resolves with a summary.',
    },
    {
      kind: 'Method',
      name: 'getValidationErrors',
      description: 'Returns stored errors keyed by row and column id.',
    },
    {
      kind: 'Event',
      name: 'validation:changed',
      description: 'Fires when stored errors change.',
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
    const latency = Number(values.latency ?? 500);
    const taken = new Set(['Ada Abbott', 'Bishop Barrera']);
    const engine = createValidationEngine<Person>({
      policy: String(values.policy ?? 'block') as 'block',
      validators: {
        age: [(v) => (Number(v) >= 0 ? undefined : 'Age must be >= 0')],
        name: [
          (v, { signal }) =>
            new Promise((resolve) => {
              const timer = setTimeout(
                () =>
                  resolve(
                    taken.has(String(v)) ? 'Name already exists' : undefined,
                  ),
                latency,
              );
              signal.addEventListener('abort', () => clearTimeout(timer));
            }),
        ],
      },
    });
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, {
      grid,
      onEdit(edit) {
        const columnId = edit.columnId as 'age' | 'name';
        if (columnId !== 'age' && columnId !== 'name') return;
        void check(edit.rowId, columnId, edit.newValue, edit.oldValue);
      },
    });
    const status = demo.output('Validation status', '0 error(s)', 'Validation');
    const messages = demo.box('Validation');
    const rowOf = (rowId: string) => grid.getRowNode(rowId)?.data;
    const patch = (rowId: string, columnId: string, value: unknown) =>
      grid.setRows(
        grid
          .getState()
          .rows.map((item) =>
            String(item.id) === rowId ? { ...item, [columnId]: value } : item,
          ),
      );
    const check = async (
      rowId: string,
      columnId: 'age' | 'name',
      value: unknown,
      previous?: unknown,
      input?: HTMLInputElement,
    ) => {
      const row = rowOf(rowId);
      if (!row) return;
      error[columnId].textContent = 'checking...';
      const result = await engine.validateCell(rowId, columnId, value, row);
      if (result.superseded) return;
      error[columnId].textContent = result.errors[0]?.message ?? '';
      if (input) {
        for (const [name, v] of Object.entries(
          engine.getCellAria(rowId, columnId, error[columnId].id),
        ))
          input.setAttribute(name, v);
        if (result.valid) input.removeAttribute('aria-invalid');
      }
      if (result.commit && input) patch(rowId, columnId, value);
      // An edit made in the grid is already committed: undo it when the policy blocks it.
      if (!result.commit && !input && previous !== undefined)
        patch(rowId, columnId, previous);
      status.value = `${engine.getValidationErrors().length} error(s)`;
    };
    const error = {
      age: doc.createElement('p'),
      name: doc.createElement('p'),
    };
    error.age.id = 'err-age';
    error.name.id = 'err-name';
    messages.append(error.age, error.name);
    const row = rowOf('1');
    const fields = {
      age: demo.input('Age', {}, () => undefined),
      name: demo.input('Name', {}, () => undefined),
    };
    fields.age.value = String(row?.age ?? '');
    fields.name.value = row?.name ?? '';
    fields.age.addEventListener(
      'change',
      () =>
        void check('1', 'age', Number(fields.age.value), undefined, fields.age),
    );
    fields.name.addEventListener(
      'change',
      () => void check('1', 'name', fields.name.value, undefined, fields.name),
    );
    demo.button('Validate all', () => {
      void engine
        .validate(
          grid
            .getVisibleRows()
            .slice(0, 10)
            .map((person) => ({
              id: String(person.id),
              row: person,
            })),
        )
        .then((summary) => {
          status.value = summary.message;
        });
    });
  },
} satisfies Example;
