import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    mountGroupingDemo(target, {\n      grouping: {\n        grandTotal: 'bottom',\n        columns: [\n          { id: 'region', header: 'Region' },\n          { id: 'units', header: 'Units', aggregate: 'sum' },\n          { id: 'price', header: 'Price (weighted avg)', width: 180, aggregate: { type: 'weightedAvg', weightField: 'units' } },\n          { id: 'revenue', header: 'Revenue', aggregate: 'sum' },\n        ],\n      },\n    });";

export default {
  featureId: 'GRID-A16-F20',
  title: 'Weighted aggregators',
  description:
    'A built-in weighted average computes sum(value*weight)/sum(weight) using another column as the weight. Correct roll-ups across levels avoid the common error of averaging averages.',
  expectedBehavior:
    'Price shows the average weighted by units, rolled up from the rows and not by averaging averages.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].aggregate: {type: 'weightedAvg', weightField}",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "columns[].aggregate: {type: 'weightedSum', weightField}",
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
        grandTotal: 'bottom',
        columns: [
          { id: 'region', header: 'Region' },
          { id: 'units', header: 'Units', aggregate: 'sum' },
          {
            id: 'price',
            header: 'Price (weighted avg)',
            width: 180,
            aggregate: { type: 'weightedAvg', weightField: 'units' },
          },
          { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
        ],
      },
    });
  },
} satisfies Example;
