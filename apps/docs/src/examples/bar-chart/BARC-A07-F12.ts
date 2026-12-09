import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F12',
  title: 'Inside label overflow',
  description: 'Labels that do not fit move outside.',
  expectedBehavior:
    'The tiny January and March bars print their value above the bar.',
  code: "  data: [{ month: 'Jan', sales: 3 }, { month: 'Feb', sales: 78 }, { month: 'Mar', sales: 9 }, { month: 'Apr', sales: 93 }], dataLabels: { position: 'center', overflow: 'outside' },",
  props: {
    data: [
      { month: 'Jan', sales: 3 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 9 },
      { month: 'Apr', sales: 93 },
    ],
    dataLabels: { position: 'center', overflow: 'outside' },
  },
});
