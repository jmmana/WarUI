import { lineChartExample, note } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F19',
  title: 'Loader with resolution',
  description: 'The loader receives the chart resolution in pixels.',
  expectedBehavior: 'The note shows the resolution passed to the loader.',
  code: '  source: ({ resolution }) => load(resolution),',
  props: {
    series: [{ yField: 'net' }],
    source: ({ resolution }: { resolution: number }) => [
      { month: 'w' + resolution, net: 5 },
      { month: 'x', net: 9 },
    ],
    setup: (chart, target) => {
      note(target, 'loader runs with the chart width as resolution');
    },
  },
});
