import { createColumnModel, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const model = createColumnModel({
  columns: [{ id: 'name' }, { id: 'internal-cost', hidden: true }],
  onColumnVisibilityChanged: (e) => log(e.columnIds, e.visible),
});
model.setColumnsVisible(['internal-cost', 'margin'], true); // one event
model.isColumnVisible('internal-cost'); // true
model.getVisibleColumnCount(); // for aria-colcount
model.getFocusFallback('margin'); // where focus goes when it is hidden`;

const names = [
  'SKU',
  'Product',
  'Category',
  'Supplier',
  'Stock',
  'Price',
  'Internal Cost',
  'Margin',
  'Updated',
  'Owner',
];
const slug = (name: string) => name.toLowerCase().replace(/\s+/g, '-');
const WIDTH = 120;

export default {
  featureId: 'GRID-A08-F12',
  title: 'Column visibility toggle',
  description:
    'Show or hide columns through their definition or the API without removing them from the column model. Hidden columns keep their width, position and pin side.',
  expectedBehavior:
    'Toggling a checkbox hides or shows the column immediately. A re-shown column returns to its original position and width. A batch call emits a single event. When focus is on a column that gets hidden, it moves to the nearest visible header.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.hidden',
      description: 'Start the column hidden.',
    },
    {
      kind: 'Method',
      name: 'api.setColumnsVisible',
      description: 'Shows or hides several columns with one event.',
    },
    {
      kind: 'Method',
      name: 'api.isColumnVisible',
      description: 'Reports whether a column is visible.',
    },
    {
      kind: 'Event',
      name: 'columnVisibilityChanged',
      description: 'Fires once per batch with columnIds, visible and source.',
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
    const model = createColumnModel({
      columns: names.map((name) => ({
        id: slug(name),
        hidden: name === 'Internal Cost',
      })),
      defaultColumnDef: { width: WIDTH },
      onColumnVisibilityChanged: (e) => {
        log.add(
          `columnVisibilityChanged ${e.columnIds.join(',')} visible=${e.visible} source=${e.source}`,
        );
      },
    });
    const labels = new Map(names.map((n) => [slug(n), n] as const));
    type Cell = { n: number };
    const rows: Cell[] = Array.from({ length: 500 }, (_, n) => ({ n }));
    const build = () =>
      createGrid<Cell>({
        batching: 'sync',
        rows,
        columns: model.getDisplayOrder().map((id) => ({
          id,
          header: labels.get(id) ?? id,
          width: WIDTH,
          valueGetter: (row: Cell) => `${labels.get(id)} ${row.n + 1}`,
        })),
        getRowId: (row) => String(row.n),
      });
    const demo = mountGridDemo(target, {
      grid: build(),
      label: 'Products',
      selection: 'none',
      editable: [],
      height: 300,
    });
    const log = demo.log('Event log', 'Event log');
    const empty = demo.output('Column state', '', 'Column state');
    const boxes = new Map<string, HTMLInputElement>();
    const render = (focusedHidden?: string) => {
      demo.grid.dispose();
      demo.setGrid(build());
      const order = model.getDisplayOrder();
      for (const [id, input] of boxes)
        input.checked = model.isColumnVisible(id);
      empty.value = order.length ? '' : 'All columns are hidden.';
      demo.view.setMessage(
        order.length ? undefined : 'All columns are hidden.',
      );
      if (focusedHidden) {
        const next = model.getFocusFallback(focusedHidden);
        const index = order.indexOf(next ?? '');
        demo.view.gridElement
          .querySelector<HTMLElement>(
            `[role="columnheader"][data-col="${index}"]`,
          )
          ?.focus();
      }
    };
    for (const name of names) {
      const input = demo.toggle(
        name,
        model.isColumnVisible(slug(name)),
        (on) => {
          model.setColumnsVisible([slug(name)], on);
          render();
        },
      );
      boxes.set(slug(name), input);
    }
    demo.button('Show all', () => {
      model.setColumnsVisible([...boxes.keys()], true);
      render();
    });
    demo.select(
      'Role',
      [
        ['viewer', 'Viewer'],
        ['admin', 'Admin'],
      ],
      (value) => {
        model.setColumnsVisible(['internal-cost', 'margin'], value === 'admin');
        render();
      },
    );
    demo.view.gridElement.addEventListener('keydown', (event) => {
      const header = (event.target as HTMLElement).closest<HTMLElement>(
        '[role="columnheader"]',
      );
      if (event.key !== 'Delete' || !header) return;
      const id = model.getDisplayOrder()[Number(header.dataset.col)];
      if (!id) return;
      model.setColumnsVisible([id], false);
      render(id);
    });
    demo.stat('Tip', 'Focus a header and press Delete to hide its column');
  },
} satisfies Example;
