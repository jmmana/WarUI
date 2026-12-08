import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F07',
  title: 'Overlapped bars',
  description: 'Series overlap inside the band.',
  expectedBehavior: 'Costs overlap sales by 60%.',
  code: "  series: twoSeries, layout: 'overlapped', barOverlap: 0.6,",
  props: { series: twoSeries, layout: 'overlapped', barOverlap: 0.6 },
});
