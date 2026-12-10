import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F07',
  title: 'Vue 3 adapter with v-model selection',
  description: 'The Vue wrapper binds props and emits chart events.',
  expectedBehavior: 'Selection round-trips through v-model.',
  code: '  // <WarBarChart v-model:selected="selected" />',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
