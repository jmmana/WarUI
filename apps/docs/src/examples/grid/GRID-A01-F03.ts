import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `import { createGrid } from '@warlockcode/warui-core';

const api = createGrid({
  rows: [{ name: 'Ada', age: 36 }, { name: 'Omar', age: 29 }],
  columns: [
    { id: 'name', field: 'name' },
    { id: 'age', field: 'age' },
  ],
});
const before = api.getState();
api.setSort([{ columnId: 'age', direction: 'asc' }]);
console.log(api.getState().columns === before.columns);
`;

export default {
  featureId: 'GRID-A01-F03',
  title: 'Immutable grid snapshots',
  description:
    'Inspect versioned grid state and compare the references of each slice after a change.',
  expectedBehavior:
    'A committed change increments the version and preserves unrelated references. Direct mutation fails in development mode.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getState',
      type: '() => GridState<TRow>',
      description: 'Returns the last committed, structurally shared snapshot.',
    },
    {
      kind: 'Type',
      name: 'GridState',
      description:
        'Contains version, column definitions, sorting query, and selected row IDs.',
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
    const grid = createPeopleGrid(500, { development: true });
    const demo = mountGridDemo(target, { grid });
    const highlight = demo.toggle('Highlight changed slices', true, () =>
      update(),
    );
    const status = demo.output('Snapshot changes', '', 'Snapshot');
    const tree = doc.createElement('ul');
    tree.setAttribute('role', 'tree');
    tree.setAttribute('aria-label', 'State references');
    demo.box('State references').append(tree);
    const keys = ['columns', 'query', 'selection', 'rows'] as const;
    const nodes = keys.map((key, index) => {
      const node = doc.createElement('li');
      node.setAttribute('role', 'treeitem');
      node.tabIndex = index === 0 ? 0 : -1;
      tree.append(node);
      return { key, node };
    });
    tree.addEventListener('keydown', (event) => {
      const index = nodes.findIndex(({ node }) => node === event.target);
      const next =
        event.key === 'ArrowDown'
          ? index + 1
          : event.key === 'ArrowUp'
            ? index - 1
            : event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? nodes.length - 1
                : undefined;
      if (next === undefined) return;
      event.preventDefault();
      const previous = nodes[index]?.node;
      const item = nodes[next]?.node;
      if (!previous || !item) return;
      previous.tabIndex = -1;
      item.tabIndex = 0;
      item.focus();
    });

    let previous = grid.getState();
    let changed: string[] = [];
    let nextId = 1;
    const references = new WeakMap<object, number>();
    function update(committed = false) {
      const current = grid.getState();
      if (committed)
        changed = keys.filter((key) => previous[key] !== current[key]);
      for (const { key, node } of nodes) {
        const slice = current[key];
        let id = references.get(slice);
        if (id === undefined) {
          id = nextId++;
          references.set(slice, id);
        }
        node.textContent = `${key} reference ${id}`;
        node.style.fontWeight =
          highlight.checked && changed.includes(key) ? '700' : '';
      }
      previous = current;
      status.value = `Version ${current.version}. Changed: ${changed.join(', ') || 'none'}.`;
    }
    // Header clicks, row selection and cell edits commit through the same API.
    grid.subscribe(
      (snapshot) => snapshot,
      () => update(true),
    );
    let ascending = true;
    demo.button('Sort by age', () => {
      grid.setSort([
        { columnId: 'age', direction: ascending ? 'asc' : 'desc' },
      ]);
      ascending = !ascending;
    });
    demo.button('Select row 3', () => grid.setSelection(['3']));
    demo.button('Attempt direct mutation', () => {
      try {
        Object.assign(grid.getState().query, { sort: [] });
      } catch (error) {
        status.value = error instanceof Error ? error.name : 'Mutation failed';
      }
    });
    update();
  },
} satisfies Example;
