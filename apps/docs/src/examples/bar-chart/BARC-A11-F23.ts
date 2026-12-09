import {
  barChartExample,
  days,
  twoSeries,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F23',
  title: 'Grouped bars',
  description: 'The window applies to whole groups.',
  expectedBehavior: 'Zoom: both series of each day stay together.',
  code: '  data: days, zoom: { enabled: true, buttons: true, visibleCategories: 8 }, series: twoSeries, stacked: false, legend: true,',
  props: {
    data: days,
    zoom: { enabled: true, buttons: true, visibleCategories: 8 },
    series: twoSeries,
    stacked: false,
    legend: true,
  },
});
