import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F11',
  title: 'Hide labels on small bars',
  description: 'Skip labels that do not fit.',
  expectedBehavior: 'The tiny bar has no label.',
  code: "  data: [{ month: 'Jan', sales: 90 }, { month: 'Feb', sales: 3 }], dataLabels: { position: 'center', minBarLength: 24 },",
  props: {
    data: [
      { month: 'Jan', sales: 90 },
      { month: 'Feb', sales: 3 },
    ],
    dataLabels: { position: 'center', minBarLength: 24 },
  },
});
