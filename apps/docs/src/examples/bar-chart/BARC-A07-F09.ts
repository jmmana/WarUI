import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F09',
  title: 'Label box',
  description: 'Style labels and add a background.',
  expectedBehavior: 'Bold labels on a box.',
  code: "  dataLabels: { position: 'center', style: { fontWeight: '700', background: 'var(--war-color-surface)' } },",
  props: {
    dataLabels: {
      position: 'center',
      style: { fontWeight: '700', background: 'var(--war-color-surface)' },
    },
  },
});
