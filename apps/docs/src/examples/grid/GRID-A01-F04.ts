import type { Example } from '../../lib/examples.js';
import { action, productGrid } from '../../lib/grid-demo.js';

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
    const doc = target.ownerDocument;
    const grid = productGrid(20);
    const widget = (name: string) => {
      const output = doc.createElement('output');
      output.setAttribute('aria-label', name);
      let renders = 0;
      const update = (value: string | number) => {
        output.value = `${name}: ${value} (${++renders} updates)`;
      };
      return { output, update };
    };
    const selection = widget('Selection');
    const sort = widget('Sort model');
    const rows = widget('Row count');
    const checkbox = doc.createElement('input');
    checkbox.type = 'checkbox';
    const selectionControl = doc.createElement('label');
    selectionControl.append(checkbox, ' Select row 3');
    checkbox.addEventListener('input', () =>
      grid.setSelection(checkbox.checked ? ['3'] : []),
    );
    const equality = doc.createElement('input');
    equality.type = 'checkbox';
    equality.checked = true;
    const equalityControl = doc.createElement('label');
    equalityControl.append(equality, ' Use shallow equality');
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
    equality.addEventListener('input', () => {
      unsubscribe();
      unsubscribe = subscribeSort(false);
    });
    grid.subscribe(
      ({ selection }) => selection.rowIds.length,
      selection.update,
      { fireImmediately: true },
    );
    grid.subscribe(() => grid.getRowCount(), rows.update, {
      fireImmediately: true,
    });
    const stop = action(doc, 'Unsubscribe sort widget', () => {
      unsubscribe();
      stop.disabled = true;
      equality.disabled = true;
    });
    target.append(
      action(doc, 'Sort by price', () =>
        grid.setSort([{ columnId: 'price', direction: 'asc' }]),
      ),
      action(doc, 'Sort by name', () =>
        grid.setSort([{ columnId: 'name', direction: 'desc' }]),
      ),
      selectionControl,
      equalityControl,
      stop,
      selection.output,
      sort.output,
      rows.output,
    );
  },
} satisfies Example;
