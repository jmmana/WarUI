import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F14',
  title: 'Overlap avoidance chain',
  description: 'Strategies are tried in order until the labels fit.',
  expectedBehavior:
    'Narrow the frame: labels wrap, then stagger, rotate or hide; the event names the strategy.',
  code: "  data: [ { month: 'North America region', sales: 62, area: 'Americas' }, { month: 'Latin America region', sales: 41, area: 'Americas' }, { month: 'Western Europe region', sales: 80, area: 'Europe' }, { month: 'South East Asia region', sales: 55, area: 'Asia' }, ], categoryAxis: { overlap: ['wrap', 'stagger', 'rotate', 'hide'] }, resizable: true, onEvent: 'war-label-layout',",
  props: {
    data: [
      { month: 'North America region', sales: 62, area: 'Americas' },
      { month: 'Latin America region', sales: 41, area: 'Americas' },
      { month: 'Western Europe region', sales: 80, area: 'Europe' },
      { month: 'South East Asia region', sales: 55, area: 'Asia' },
    ],
    categoryAxis: { overlap: ['wrap', 'stagger', 'rotate', 'hide'] },
    resizable: true,
    onEvent: 'war-label-layout',
  },
});
