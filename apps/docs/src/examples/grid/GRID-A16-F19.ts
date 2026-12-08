import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target, {\n      grouping: {\n        groupBy: ['region'],\n        columns: [\n          { id: 'region', header: 'Region' },\n          { id: 'rep', header: 'Rep', aggregate: 'distinct', aggregateLabel: 'reps' },\n          { id: 'units', header: 'Units', aggregate: 'median', aggregateLabel: 'median' },\n          { id: 'revenue', header: 'Revenue', aggregate: 'sum' },\n        ],\n        onWarning: () => {},\n      },\n    });\n    kit.registerAggregator('median', {\n      init: () => [] as number[],\n      add: (state, value) => [...(state as number[]), value as number],\n      merge: (a, b) => [...(a as number[]), ...(b as number[])],\n      result: (state) => {\n        const list = [...(state as number[])].sort((a, b) => a - b);\n        const mid = list.length >> 1;\n        return list.length % 2 ? list[mid] : (list[mid - 1]! + list[mid]!) / 2;\n      },\n    });\n    kit.registerAggregator('distinct', {\n      init: () => new Set(),\n      add: (state, value) => (state as Set<unknown>).add(value),\n      merge: (into, from) => new Set([...(into as Set<unknown>), ...(from as Set<unknown>)]),\n      result: (state) => (state as Set<unknown>).size,\n    });\n    demo.refresh();";

export default {
  featureId: 'GRID-A16-F19',
  title: 'Custom aggregators',
  description:
    'Developers can register named aggregator functions, such as median, distinct count or concatenation, and use them like the built-ins. The contract supports both full recomputation and incremental add/remove.',
  expectedBehavior:
    'Units use a registered median aggregator and Rep a distinct count, both used by name like the built-ins.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.registerAggregator(name, def)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'AggregatorDef {init, add, remove?, merge?, result}',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns[].aggregate (custom name or function)',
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
      grouping: {
        groupBy: ['region'],
        columns: [
          { id: 'region', header: 'Region' },
          {
            id: 'rep',
            header: 'Rep',
            aggregate: 'distinct',
            aggregateLabel: 'reps',
          },
          {
            id: 'units',
            header: 'Units',
            aggregate: 'median',
            aggregateLabel: 'median',
          },
          { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
        ],
        onWarning: () => {},
      },
    });
    kit.registerAggregator('median', {
      init: () => [] as number[],
      add: (state, value) => [...(state as number[]), value as number],
      merge: (a, b) => [...(a as number[]), ...(b as number[])],
      result: (state) => {
        const list = [...(state as number[])].sort((a, b) => a - b);
        const mid = list.length >> 1;
        return list.length % 2 ? list[mid] : (list[mid - 1]! + list[mid]!) / 2;
      },
    });
    kit.registerAggregator('distinct', {
      init: () => new Set(),
      add: (state, value) => (state as Set<unknown>).add(value),
      merge: (into, from) =>
        new Set([...(into as Set<unknown>), ...(from as Set<unknown>)]),
      result: (state) => (state as Set<unknown>).size,
    });
    demo.refresh();
  },
} satisfies Example;
