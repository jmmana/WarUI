import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target, { grouping: { groupBy: ['region', 'rep'] } });\n    demo.select('Order groups by', [['key', 'Name A to Z'], ['keyDesc', 'Name Z to A'], ['revenue', 'Highest revenue'], ['units', 'Fewest units']], (value) => {\n      if (value === 'revenue') kit.setGroupSort([{ column: 'revenue', by: 'aggregate', direction: 'desc' }]);\n      else if (value === 'units') kit.setGroupSort([{ column: 'units', by: 'aggregate', direction: 'asc' }]);\n      else\n        kit.setGroupSort(\n          ['region', 'rep'].map((column) => ({ column, by: 'key' as const, direction: value === 'key' ? ('asc' as const) : ('desc' as const) })),\n        );\n    });";

export default {
  featureId: 'GRID-A16-F16',
  title: 'Sorting groups and rows inside groups',
  description:
    "Groups can be sorted by key or by an aggregate value, independently of how leaf rows are sorted within each group. This allows views such as 'regions by highest revenue, orders by date'.",
  expectedBehavior:
    'Order regions by key or by their revenue, independently of the row sort you set with the column headers.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.groupSort [{column, by: key|aggregate, direction}]',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.sort',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'events.sortChanged',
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
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: { groupBy: ['region', 'rep'] },
    });
    demo.select(
      'Order groups by',
      [
        ['key', 'Name A to Z'],
        ['keyDesc', 'Name Z to A'],
        ['revenue', 'Highest revenue'],
        ['units', 'Fewest units'],
      ],
      (value) => {
        if (value === 'revenue')
          kit.setGroupSort([
            { column: 'revenue', by: 'aggregate', direction: 'desc' },
          ]);
        else if (value === 'units')
          kit.setGroupSort([
            { column: 'units', by: 'aggregate', direction: 'asc' },
          ]);
        else
          kit.setGroupSort(
            ['region', 'rep'].map((column) => ({
              column,
              by: 'key' as const,
              direction: value === 'key' ? ('asc' as const) : ('desc' as const),
            })),
          );
      },
    );
  },
} satisfies Example;
