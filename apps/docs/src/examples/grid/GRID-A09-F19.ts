import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "let locked = (_: string) => false;\nconst { sort, demo } = mountSortDemo(\n  target,\n  sortSamples,\n  sortColumns.map((c) => (c.id === 'id' ? { ...c, sortable: false } : c)),\n  { lockedSortModel: [{ columnId: 'priority', direction: 'asc' }] },\n  {\n    decorateHeader: (cell, columnId) => {\n      if (locked(columnId)) cell.querySelector('.wgd-label')?.append(' (locked)');\n    },\n  },\n);\nlocked = sort.isLocked;\ndemo.refresh();\ndemo.button('Clear sort', () => sort.clearSort());";

export default {
  featureId: 'GRID-A09-F19',
  title: 'Disabling and Locking Sorts',
  description:
    'Columns can be made unsortable. Sorts can also be locked so users cannot remove or reorder them, while still being able to add secondary sorts. Locked sorts show a lock indicator.',
  expectedBehavior:
    'Priority stays first with a lock; Id cannot be sorted; other columns add secondary sorts.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'lockedSortModel',
      description: 'Keys that stay first and cannot be removed.',
    },
    {
      kind: 'Option',
      name: 'sortable',
      description: 'false makes a column unsortable.',
    },
    {
      kind: 'Method',
      name: 'isLocked',
      description: 'Whether a key is locked.',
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
    let locked = (_: string) => false;
    const { sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns.map((c) => (c.id === 'id' ? { ...c, sortable: false } : c)),
      { lockedSortModel: [{ columnId: 'priority', direction: 'asc' }] },
      {
        decorateHeader: (cell, columnId) => {
          if (locked(columnId))
            cell.querySelector('.wgd-label')?.append(' (locked)');
        },
      },
    );
    locked = sort.isLocked;
    demo.refresh();
    demo.button('Clear sort', () => sort.clearSort());
  },
} satisfies Example;
