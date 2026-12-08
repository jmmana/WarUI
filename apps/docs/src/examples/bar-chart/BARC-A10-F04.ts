import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F04',
  title: 'Cursor styling',
  description: 'Cursors for bars and for the empty plot.',
  expectedBehavior:
    'Bars over 60 show a pointer, others "not-allowed", the plot a crosshair.',
  code: "  interaction: { cursor: { plot: 'crosshair', resolver: (datum) => (datum.sales > 60 ? 'pointer' : 'not-allowed') } },",
  props: {
    interaction: {
      cursor: {
        plot: 'crosshair',
        resolver: (datum) => (datum.sales > 60 ? 'pointer' : 'not-allowed'),
      },
    },
  },
});
