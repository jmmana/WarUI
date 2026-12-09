import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F22',
  title: 'Typed-array columns',
  description: 'Typed-array columns.',
  expectedBehavior: 'Data given as typed arrays and a dictionary.',
  code: "  data: { values: new Float64Array([42, 78, 61, 93]), categoryCodes: new Int32Array([0, 1, 2, 3]), categoryDictionary: ['North', 'South', 'East', 'West'] }, buttons: [['Memory', (c) => c.dispatchEvent(new CustomEvent('war-demo', { detail: c.getMemoryStats() }))]], onEvent: 'war-demo',",
  props: {
    data: {
      values: new Float64Array([42, 78, 61, 93]),
      categoryCodes: new Int32Array([0, 1, 2, 3]),
      categoryDictionary: ['North', 'South', 'East', 'West'],
    },
    buttons: [
      [
        'Memory',
        (c) =>
          c.dispatchEvent(
            new CustomEvent('war-demo', { detail: c.getMemoryStats() }),
          ),
      ],
    ],
    onEvent: 'war-demo',
  },
});
