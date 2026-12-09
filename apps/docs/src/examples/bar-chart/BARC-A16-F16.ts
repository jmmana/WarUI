import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F16',
  title: 'Pattern fills',
  description: 'Rules can set one of six patterns.',
  expectedBehavior: 'High bars are striped, low bars dotted.',
  code: "  encoding: { rules: [{ op: 'gte', value: 70, color: 'token:success', pattern: 'grid' }, { op: 'lt', value: 70, color: 'token:danger', pattern: 'backslash' }], legend: true },",
  props: {
    encoding: {
      rules: [
        { op: 'gte', value: 70, color: 'token:success', pattern: 'grid' },
        { op: 'lt', value: 70, color: 'token:danger', pattern: 'backslash' },
      ],
      legend: true,
    },
  },
});
