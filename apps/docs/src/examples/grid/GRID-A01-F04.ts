import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `import { createGrid } from '@warlockcode/warui-core';

const api = createGrid({ rows: [{ id: 1 }], columns: [] });
const remove = api.subscribe(
  state => state.selection.rowIds.length,
  selected => console.log(selected),
  { fireImmediately: true },
);
api.setSelection(['1']);
remove();
`;

export default {
  featureId: 'GRID-A01-F04',
  title: 'Grid selector subscriptions',
  description:
    'Track three independent state selections and compare reference equality with shallow equality.',
  expectedBehavior:
    'Selection, sorting and row-count widgets update only when their selected values change. An unsubscribed widget keeps its final counter.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'select',
      description: 'Reads a derived value from the last committed snapshot.',
    },
    {
      kind: 'Method',
      name: 'subscribe',
      description:
        'Runs the listener after committed changes that pass the equality check.',
    },
    {
      kind: 'Type',
      name: 'SubscribeOptions',
      description:
        'Supports custom equalityFn and synchronous fireImmediately.',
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
    const grid = createPeopleGrid();
    const demo = mountGridDemo(target, { grid });
    const widget = (name: string) => {
      const output = demo.output(name, '', 'Subscribed widgets');
      let renders = 0;
      const update = (value: string | number) => {
        output.value = `${name}: ${value} (${++renders} updates)`;
      };
      return { output, update };
    };
    const selection = widget('Selection');
    const sort = widget('Sort model');
    const rows = widget('Row count');
    demo.button('Sort by age', () =>
      grid.setSort([{ columnId: 'age', direction: 'asc' }]),
    );
    demo.button('Sort by name', () =>
      grid.setSort([{ columnId: 'name', direction: 'desc' }]),
    );
    const checkbox = demo.toggle('Select row 3', false, (checked) =>
      grid.setSelection(checked ? ['3'] : []),
    );
    const equality = demo.toggle('Use shallow equality', true, () => {
      unsubscribe();
      unsubscribe = subscribeSort(false);
    });
    const subscribeSort = (fireImmediately: boolean) =>
      grid.subscribe<string[]>(
        ({ query }) =>
          query.sort.map(
            ({ columnId, direction }) => `${columnId} ${direction}`,
          ),
        (current) => sort.update(current.join(', ') || 'none'),
        {
          fireImmediately,
          ...(equality.checked && {
            equalityFn: (previous, current) =>
              previous.length === current.length &&
              previous.every((item, i) => item === current[i]),
          }),
        },
      );
    let unsubscribe = subscribeSort(true);
    grid.subscribe(
      ({ selection }) => selection.rowIds.length,
      (count) => {
        selection.update(count);
        checkbox.checked = grid.getState().selection.rowIds.includes('3');
      },
      { fireImmediately: true },
    );
    grid.subscribe(() => grid.getRowCount(), rows.update, {
      fireImmediately: true,
    });
    const stop = demo.button('Unsubscribe sort widget', () => {
      unsubscribe();
      stop.disabled = true;
      equality.disabled = true;
    });
  },
} satisfies Example;
