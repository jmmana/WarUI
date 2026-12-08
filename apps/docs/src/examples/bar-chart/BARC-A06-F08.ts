import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F08',
  title: 'Shaded value band',
  description: 'Shaded value band.',
  expectedBehavior: 'The range from 40 to 70 is shaded.',
  code: "  bands: [{ id: 'ok', from: 40, to: 70, label: 'Healthy', tooltip: 'Expected range' }],",
  props: {
    bands: [
      {
        id: 'ok',
        from: 40,
        to: 70,
        label: 'Healthy',
        tooltip: 'Expected range',
      },
    ],
  },
});
