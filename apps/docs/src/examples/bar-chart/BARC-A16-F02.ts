import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F02',
  title: 'Color bands',
  description: 'Each value falls in one range.',
  expectedBehavior: 'Low, medium and high bars use three colors.',
  code: "  encoding: { bands: [{ to: 50, color: 'token:danger', label: 'Low' }, { from: 50, to: 80, color: 'token:warning', label: 'Medium' }, { from: 80, color: 'token:success', label: 'High' }], legend: true },",
  props: {
    encoding: {
      bands: [
        { to: 50, color: 'token:danger', label: 'Low' },
        { from: 50, to: 80, color: 'token:warning', label: 'Medium' },
        { from: 80, color: 'token:success', label: 'High' },
      ],
      legend: true,
    },
  },
});
