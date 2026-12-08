import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    let changed = new Set<string>();\n    const { kit, demo, rows } = mountGroupingDemo(target, {\n      view: {\n        cellClass: (row, columnId) =>\n          row.kind === 'group' && columnId === 'revenue' && changed.has(row.id) ? 'changed' : undefined,\n      },\n    });\n    const log = demo.log('aggregatesUpdated');\n    kit.on('aggregatesUpdated', ({ paths }) => {\n      changed = new Set(paths.map((path) => `group:${JSON.stringify(path)}`));\n      log.add(paths.filter((p) => p.length).map((p) => p.join(' / ')).join(', '));\n      demo.view.refresh();\n    });\n    let next = 1000;\n    demo.button('Raise first sale', () => {\n      const row = kit.getRow('0')!;\n      kit.applyTransaction({ update: [{ ...row, revenue: row.revenue + 1000 }] });\n    });\n    demo.button('Move first sale to South', () => kit.applyTransaction({ update: [{ ...kit.getRow('0')!, region: 'South' }] }));\n    demo.button('Add a sale', () => kit.applyTransaction({ add: [{ ...rows[1]!, id: next++ }] }));";

export default {
  featureId: 'GRID-A16-F22',
  title: 'Incremental recalculation on edits and transactions',
  description:
    'When cells are edited or rows are added, removed or updated, only the affected group paths are re-aggregated, and rows move between groups when their key changes. This keeps large grouped grids responsive under live data.',
  expectedBehavior:
    'Apply live changes: only the affected groups are recalculated, changed totals are marked and open groups stay open.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.applyTransaction({add, update, remove})',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.recalcMode (incremental | full)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'events.aggregatesUpdated',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.flashChangedAggregates',
      description: 'Specified surface; shown here with the headless kit.',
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
    let changed = new Set<string>();
    const { kit, demo, rows } = mountGroupingDemo(target, {
      view: {
        cellClass: (row, columnId) =>
          row.kind === 'group' && columnId === 'revenue' && changed.has(row.id)
            ? 'changed'
            : undefined,
      },
    });
    const log = demo.log('aggregatesUpdated');
    kit.on('aggregatesUpdated', ({ paths }) => {
      changed = new Set(paths.map((path) => `group:${JSON.stringify(path)}`));
      log.add(
        paths
          .filter((p) => p.length)
          .map((p) => p.join(' / '))
          .join(', '),
      );
      demo.view.refresh();
    });
    let next = 1000;
    demo.button('Raise first sale', () => {
      const row = kit.getRow('0')!;
      kit.applyTransaction({
        update: [{ ...row, revenue: row.revenue + 1000 }],
      });
    });
    demo.button('Move first sale to South', () =>
      kit.applyTransaction({
        update: [{ ...kit.getRow('0')!, region: 'South' }],
      }),
    );
    demo.button('Add a sale', () =>
      kit.applyTransaction({ add: [{ ...rows[1]!, id: next++ }] }),
    );
  },
} satisfies Example;
