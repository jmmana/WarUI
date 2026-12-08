import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F14',
  title: 'Declarative rules',
  description: 'JSON rules with operators.',
  expectedBehavior: 'Bars above 80 and below 50 are highlighted.',
  code: "  encoding: { rules: [{ op: 'gt', value: 80, color: 'token:success', label: 'Great' }, { op: 'lt', value: 50, color: 'token:danger', label: 'Poor' }], legend: true },",
  props: {
    encoding: {
      rules: [
        { op: 'gt', value: 80, color: 'token:success', label: 'Great' },
        { op: 'lt', value: 50, color: 'token:danger', label: 'Poor' },
      ],
      legend: true,
    },
  },
});
