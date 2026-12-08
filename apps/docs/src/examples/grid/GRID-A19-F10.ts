import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "let source: { getVisibleRows(): readonly (typeof pageRows)[number][] } | undefined;\nconst { grid, demo } = mountPageDemo(target, {\n  view: {\n    pinnedBottomRows: () => [{ id: 0, subject: 'Total', owner: '', amount: (source?.getVisibleRows() ?? []).reduce((sum, row) => sum + row.amount, 0) }],\n  },\n});\nsource = grid;\ndemo.refresh();\ndemo.button('Add a row of 1000', () => {\n  grid.setRows([{ id: Date.now(), subject: 'New ticket', owner: 'Ana', amount: 1000 }, ...grid.getVisibleRows()]);\n});";

export default {
  featureId: 'GRID-A19-F10',
  title: 'Pinned bottom rows for totals',
  description:
    'Pins rows to the bottom of the grid, typically for totals or summaries that recalculate as data changes. Users can see aggregates without scrolling to the end.',
  expectedBehavior:
    'The total row stays at the bottom and follows data changes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'pinnedBottomRows',
      description: 'Rows kept at the bottom, recomputed on every redraw.',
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
    let source:
      { getVisibleRows(): readonly (typeof pageRows)[number][] } | undefined;
    const { grid, demo } = mountPageDemo(target, {
      view: {
        pinnedBottomRows: () => [
          {
            id: 0,
            subject: 'Total',
            owner: '',
            amount: (source?.getVisibleRows() ?? []).reduce(
              (sum, row) => sum + row.amount,
              0,
            ),
          },
        ],
      },
    });
    source = grid;
    demo.refresh();
    demo.button('Add a row of 1000', () => {
      grid.setRows([
        { id: Date.now(), subject: 'New ticket', owner: 'Ana', amount: 1000 },
        ...grid.getVisibleRows(),
      ]);
    });
  },
} satisfies Example;
