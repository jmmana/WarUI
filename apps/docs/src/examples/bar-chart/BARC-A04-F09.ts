import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F09',
  title: 'Rotated labels',
  description: 'Rotate category labels.',
  expectedBehavior: 'Labels tilt by -45 degrees.',
  code: '  categoryFormatter: (c: string) => `${c} 2026 quarter`, categoryAxis: { rotation: -45 },',
  props: {
    categoryFormatter: (c: string) => `${c} 2026 quarter`,
    categoryAxis: { rotation: -45 },
  },
});
