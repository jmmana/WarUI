import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F09',
  title: 'Svelte adapter component and action',
  description: 'barChartAction mounts the chart from use:barChart.',
  expectedBehavior: 'The action updates and tears down with the node.',
  code: '  // use:barChartAction={options}',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
