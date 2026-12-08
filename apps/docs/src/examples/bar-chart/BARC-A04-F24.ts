import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F24',
  title: 'Responsive axis rules',
  description: 'Axis options change with the chart width.',
  expectedBehavior:
    'Narrow the frame: labels rotate, then only every other one is shown.',
  code: "  data: [ { month: 'North America region', sales: 62, area: 'Americas' }, { month: 'Latin America region', sales: 41, area: 'Americas' }, { month: 'Western Europe region', sales: 80, area: 'Europe' }, { month: 'South East Asia region', sales: 55, area: 'Asia' }, ], categoryAxis: { responsive: [{ maxWidth: 600, options: { rotation: -45 } }, { maxWidth: 360, options: { interval: 1 } }] }, resizable: true,",
  props: {
    data: [
      { month: 'North America region', sales: 62, area: 'Americas' },
      { month: 'Latin America region', sales: 41, area: 'Americas' },
      { month: 'Western Europe region', sales: 80, area: 'Europe' },
      { month: 'South East Asia region', sales: 55, area: 'Asia' },
    ],
    categoryAxis: {
      responsive: [
        { maxWidth: 600, options: { rotation: -45 } },
        { maxWidth: 360, options: { interval: 1 } },
      ],
    },
    resizable: true,
  },
});
