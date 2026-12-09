import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F02',
  title: 'Every Feature Unlocked Without a License Key',
  description: 'No key, no tier: every option works.',
  expectedBehavior:
    'Stacking, export, zoom and drill work with nothing to register.',
  code: '  series: twoSeries, stacked: true, legend: true, toolbar: true,',
  props: {
    series: twoSeries,
    stacked: true,
    legend: true,
    toolbar: true,
  },
});
