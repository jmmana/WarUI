import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F05',
  title: 'Markers and hidden series',
  description: 'Tooltip rows without markers, including hidden series.',
  expectedBehavior: 'Hide Costs: the tooltip still lists it.',
  code: "  series: twoSeries, legend: true, tooltipMode: 'shared', tooltipOptions: { includeHidden: true, showMarkers: false },",
  props: {
    series: twoSeries,
    legend: true,
    tooltipMode: 'shared',
    tooltipOptions: { includeHidden: true, showMarkers: false },
  },
});
