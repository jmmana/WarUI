import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F08',
  title: 'Tick and Label Thinning',
  description: 'Labels thin out; pinned ones stay; ticks follow the height.',
  expectedBehavior: 'Narrow the box: D1 and D36 keep their labels.',
  code: "  data: days, resizable: true, categoryAxis: { overlap: ['hide'] }, responsive: { pinnedLabels: ['D1', 'D36'], autoTicks: true },",
  props: {
    data: days,
    resizable: true,
    categoryAxis: { overlap: ['hide'] },
    responsive: { pinnedLabels: ['D1', 'D36'], autoTicks: true },
  },
});
