import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit } = mountGroupingDemo(target, {\n      grouping: {\n        groupBy: ['region'],\n        columns: [\n          { id: 'region', header: 'Region' },\n          { id: 'date', header: 'Date', aggregate: 'last', aggregateLabel: 'last' },\n          { id: 'rep', header: 'Rep', aggregate: 'first', aggregateLabel: 'first' },\n          { id: 'units', header: 'Units', aggregate: 'first', aggregateLabel: 'opening' },\n          { id: 'revenue', header: 'Revenue', aggregate: 'last', aggregateLabel: 'closing' },\n        ],\n      },\n    });\n    kit.setSort([{ columnId: 'date', direction: 'asc' }]);";

export default {
  featureId: 'GRID-A16-F09',
  title: 'First and last aggregators',
  description:
    'The first and last aggregators return the value from the first or last leaf row of a group, in the current sort order. They suit snapshot values such as opening and closing balances.',
  expectedBehavior:
    'Opening and Closing show the first and last units of each group in the current sort order; click the Date header to change it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].aggregate ('first'|'last')",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.firstLastOrder (sorted | source)',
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
    const { kit } = mountGroupingDemo(target, {
      grouping: {
        groupBy: ['region'],
        columns: [
          { id: 'region', header: 'Region' },
          {
            id: 'date',
            header: 'Date',
            aggregate: 'last',
            aggregateLabel: 'last',
          },
          {
            id: 'rep',
            header: 'Rep',
            aggregate: 'first',
            aggregateLabel: 'first',
          },
          {
            id: 'units',
            header: 'Units',
            aggregate: 'first',
            aggregateLabel: 'opening',
          },
          {
            id: 'revenue',
            header: 'Revenue',
            aggregate: 'last',
            aggregateLabel: 'closing',
          },
        ],
      },
    });
    kit.setSort([{ columnId: 'date', direction: 'asc' }]);
  },
} satisfies Example;
