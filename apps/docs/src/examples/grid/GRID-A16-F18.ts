import type { Example } from '../../lib/examples.js';
import { groupBuckets } from '@warlockcode/warui-core';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { groupBuckets } from '@warlockcode/warui-core';\nimport { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    mountGroupingDemo(target, {\n      grouping: {\n        groupBy: [\n          { columnId: 'date', id: 'year', header: 'Year', groupKeyGetter: groupBuckets.dateYear((row: { date: string }) => row.date) },\n          { columnId: 'date', id: 'quarter', header: 'Quarter', groupKeyGetter: groupBuckets.dateQuarter((row: { date: string }) => row.date) },\n          {\n            columnId: 'revenue',\n            id: 'band',\n            header: 'Band',\n            groupKeyGetter: groupBuckets.numericRange((row: { revenue: number }) => row.revenue, [0, 200, 500]),\n            groupKeyFormatter: (key) => `from ${String(key)}`,\n          },\n        ],\n      },\n    });";

export default {
  featureId: 'GRID-A16-F18',
  title: 'Derived group keys: value getters, date buckets and ranges',
  description:
    'Rows can be grouped by a computed key instead of a raw value, for example by year, quarter or month of a date, or by numeric bands. A key formatter controls the label shown for each group.',
  expectedBehavior:
    'Rows are grouped by the year of their date and then by revenue band; both bands sort by their value, not their label.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].groupKeyGetter',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].groupKeyFormatter',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'built-in bucketers: dateYear, dateQuarter, dateMonth, numericRange(bands)',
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
    mountGroupingDemo(target, {
      grouping: {
        groupBy: [
          {
            columnId: 'date',
            id: 'year',
            header: 'Year',
            groupKeyGetter: groupBuckets.dateYear(
              (row: { date: string }) => row.date,
            ),
          },
          {
            columnId: 'date',
            id: 'quarter',
            header: 'Quarter',
            groupKeyGetter: groupBuckets.dateQuarter(
              (row: { date: string }) => row.date,
            ),
          },
          {
            columnId: 'revenue',
            id: 'band',
            header: 'Band',
            groupKeyGetter: groupBuckets.numericRange(
              (row: { revenue: number }) => row.revenue,
              [0, 200, 500],
            ),
            groupKeyFormatter: (key) => `from ${String(key)}`,
          },
        ],
      },
    });
  },
} satisfies Example;
