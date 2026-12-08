import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F15',
  title: 'Rotated labels',
  description: 'Turn labels.',
  expectedBehavior: 'Labels read bottom to top.',
  code: "  dataLabels: { position: 'center', rotation: -90 },",
  props: { dataLabels: { position: 'center', rotation: -90 } },
});
