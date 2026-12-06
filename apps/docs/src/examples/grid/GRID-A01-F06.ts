import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  mountGridDemo,
  peopleColumns,
  type Person,
} from './_demo/index.js';

const source = `const api = createGrid({ rows, columns, getRowId: row => String(row.id) });
api.setSelection(['1']);
api.setRows(rows.map(row => ({ ...row })));
console.log(api.getRowById('1')?.data);`;

export default {
  featureId: 'GRID-A01-F06',
  title: 'Stable row identity',
  description:
    'Refresh and reorder person objects while keeping stable selected row IDs.',
  expectedBehavior:
    'Stable IDs preserve selection and focus through refresh. Index fallback tracks positions. A duplicate leaves the prior rows intact.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'getRowId',
      description: 'Supplies a reusable logical ID, coerced to a string.',
    },
    {
      kind: 'Method',
      name: 'getRowById',
      description: 'Looks up a row node by ID in constant time.',
    },
    {
      kind: 'Method',
      name: 'getRowIndex',
      description: 'Returns the row’s source index or -1.',
    },
    {
      kind: 'Error',
      name: 'DuplicateRowIdError',
      description: 'Rejects a duplicate without replacing the previous rows.',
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
    const stable = { checked: true };
    let input: Person[] = createPeople(30);
    let warn = (_message: string): void => undefined;
    const create = () => {
      const api = createGrid<Person>({
        batching: 'sync',
        rows: input,
        columns: peopleColumns,
        ...(stable.checked && {
          getRowId: (row: Person) => String(row.id),
        }),
        development: true,
        onWarning: (warning) => {
          warn(warning);
        },
      });
      api.setSelection(['1', '3']);
      return api;
    };
    let api = create();
    const demo = mountGridDemo(target, { grid: api, height: 360 });
    const progress = demo.output('Identity result', '', 'Identity');
    warn = (message) => {
      progress.value = message;
    };
    const selected = demo.output('Selected row IDs', '', 'Identity');
    const watch = () =>
      api.subscribe(
        (state) => state.selection.rowIds,
        (ids) => {
          selected.value = `Selected IDs: ${ids.join(', ') || 'none'}`;
        },
        { fireImmediately: true },
      );
    let stop = watch();
    const replace = (candidate: Person[]) => {
      try {
        api.setRows(candidate);
        input = candidate;
        progress.value = `Updated ${api.getRowCount()} rows`;
      } catch (error) {
        progress.value =
          error instanceof Error
            ? error.name + ': ' + error.message
            : String(error);
      }
    };
    demo.toggle('Use stable id', true, (checked) => {
      stop();
      api.dispose();
      stable.checked = checked;
      progress.value = checked ? 'Stable id identity enabled' : '';
      api = create();
      demo.setGrid(api);
      stop = watch();
    });
    demo.button('Refresh data', () =>
      replace(input.map((row) => ({ ...row }))),
    );
    demo.button('Shuffle source order', () =>
      replace([...input.slice(1), ...input.slice(0, 1)]),
    );
    demo.button('Inject duplicate ID', () =>
      replace([...input, { ...input[0]! }]),
    );
  },
} satisfies Example;
