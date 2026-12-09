import { createChangeTracking, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo, type GridDemo } from './_demo/index.js';

interface Budget {
  id: number;
  category: string;
  owner: string;
  planned: number;
  actual: number;
  note: string;
}

const source = `import { createGrid, createChangeTracking } from '@warlockcode/warui-core';

const grid = createGrid({ rows, columns, getRowId: (r) => r.id });
const tracker = createChangeTracking(grid, {
  getRowId: (r) => r.id,
  dirtyIndicator: 'corner',
  onDirtyStateChanged: ({ dirtyCells, dirtyRows }) => console.log(dirtyCells, dirtyRows),
});
tracker.getChanges();
tracker.revertCell('1', 'owner');
tracker.acceptChanges();
`;

const rows: Budget[] = [
  {
    id: 1,
    category: 'Marketing',
    owner: 'Ana',
    planned: 5000,
    actual: 4800,
    note: 'Q1 campaign',
  },
  {
    id: 2,
    category: 'Travel',
    owner: 'Ben',
    planned: 3000,
    actual: 3500,
    note: 'Conferences',
  },
  {
    id: 3,
    category: 'Software',
    owner: 'Cleo',
    planned: 8000,
    actual: 7900,
    note: 'Licenses',
  },
  {
    id: 4,
    category: 'Training',
    owner: 'Dev',
    planned: 2000,
    actual: 1500,
    note: 'Courses',
  },
  {
    id: 5,
    category: 'Events',
    owner: 'Eli',
    planned: 6000,
    actual: 6400,
    note: 'Offsite',
  },
  {
    id: 6,
    category: 'Hardware',
    owner: 'Fay',
    planned: 9000,
    actual: 8700,
    note: 'Laptops',
  },
  {
    id: 7,
    category: 'Legal',
    owner: 'Gus',
    planned: 4000,
    actual: 4100,
    note: 'Contracts',
  },
  {
    id: 8,
    category: 'Office',
    owner: 'Hana',
    planned: 2500,
    actual: 2300,
    note: 'Supplies',
  },
];

const css = `
.war-cell--dirty { position: relative; }
.war-cell--dirty-corner::after { content: ''; position: absolute; top: 0; inset-inline-end: 0; border-style: solid; border-width: 0 9px 9px 0; border-color: transparent #f59e0b transparent transparent; }
.war-cell--dirty-background { background-color: color-mix(in srgb, #f59e0b 28%, transparent); box-shadow: inset 3px 0 0 #f59e0b; }
`;

export default {
  featureId: 'GRID-A14-F18',
  title: 'Dirty indicators and change tracking',
  description:
    'An editable budget grid that marks unsaved cells and lists, reverts or accepts the changes.',
  expectedBehavior:
    'Edited cells show the indicator. Editing a value back to its original removes the dirty state. The JSON panel lists the original and current values. Accepting the changes clears the markers and keeps the new values.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createChangeTracking',
      description: 'Tracks edited cells and rows against their originals.',
    },
    {
      kind: 'Method',
      name: 'getChanges',
      description: 'Lists rowId, field, oldValue and newValue per change.',
    },
    {
      kind: 'Method',
      name: 'isDirty',
      description: 'Checks the grid, a row or a cell.',
    },
    {
      kind: 'Method',
      name: 'revertCell',
      description:
        'Restores one original value (also revertRow and revertAll).',
    },
    {
      kind: 'Method',
      name: 'acceptChanges',
      description: 'Makes the current values the originals.',
    },
    {
      kind: 'Property',
      name: 'dirtyIndicator',
      type: "'corner' | 'background' | 'none'",
      description: 'Visual style of the dirty marker.',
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
    if (!doc.getElementById('wgd-dirty-style')) {
      const style = doc.createElement('style');
      style.id = 'wgd-dirty-style';
      style.textContent = css;
      doc.head.append(style);
    }
    const grid = createGrid<Budget>({
      batching: 'sync',
      getRowId: (r) => String(r.id),
      defaultColDef: { sortable: true },
      rows,
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 60 },
        { id: 'category', field: 'category', header: 'Category', width: 150 },
        { id: 'owner', field: 'owner', header: 'Owner', width: 120 },
        { id: 'planned', field: 'planned', header: 'Planned', width: 120 },
        { id: 'actual', field: 'actual', header: 'Actual', width: 120 },
        { id: 'note', field: 'note', header: 'Note', width: 200 },
      ],
    });
    let demo: GridDemo<Budget> | undefined;
    let counter: HTMLOutputElement | undefined;
    let json: HTMLPreElement | undefined;
    const tracker = createChangeTracking(grid, {
      getRowId: (r) => r.id,
      dirtyIndicator: 'corner',
      onDirtyStateChanged: () => {
        update();
        demo?.refresh();
      },
    });
    const update = () => {
      const counts = tracker.getDirtyCounts();
      if (counter)
        counter.value = `${counts.cells} dirty cells, ${counts.rows} dirty rows`;
      if (json)
        json.textContent = JSON.stringify(tracker.getChanges(), null, 2);
    };
    const idsOf = (first: unknown, second: unknown) => {
      if (typeof first === 'string') return [first, String(second)] as const;
      const info = (first ?? {}) as Record<string, unknown>;
      const rowId = info.rowId ?? info.id;
      const columnId = info.columnId ?? info.colId ?? second;
      return [String(rowId), String(columnId)] as const;
    };
    demo = mountGridDemo<Budget>(target, {
      grid,
      label: 'Budget',
      editable: ['category', 'owner', 'planned', 'actual', 'note'],
      height: 360,
      cellClass: (first: unknown, second?: unknown) => {
        const [rowId, columnId] = idsOf(first, second);
        return tracker.getCellState(rowId, columnId).className;
      },
    });
    demo.select(
      'Indicator style',
      [
        ['corner', 'Corner'],
        ['background', 'Background'],
        ['none', 'None'],
      ],
      (value) => {
        tracker.setDirtyIndicator(value as 'corner' | 'background' | 'none');
        demo?.refresh();
      },
      'corner',
    );
    demo.button('Revert all', () => {
      tracker.revertAll();
    });
    demo.button('Accept all', () => {
      tracker.acceptChanges();
    });
    counter = demo.output('Dirty count', '', 'Change summary');
    json = demo.code('getChanges() JSON', '[]');
    update();
    const root = demo.root;
    const sync = () => {
      root.querySelectorAll('[role="gridcell"]').forEach((cell) => {
        if (cell.classList.contains('war-cell--dirty'))
          cell.setAttribute(
            'aria-description',
            cell.classList.contains('war-cell--added') ? 'added' : 'modified',
          );
        else cell.removeAttribute('aria-description');
      });
    };
    new MutationObserver(sync).observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });
    sync();
  },
} satisfies Example;
