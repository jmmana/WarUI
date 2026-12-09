import { barChartExample, months } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F07',
  title: 'Adaptive Category Label Strategy',
  description: 'Labels wrap, stagger, rotate and finally hide.',
  expectedBehavior: 'Narrow the box and watch the strategy reported below.',
  code: "  resizable: true, categoryAxis: { overlap: ['wrap', 'stagger', 'rotate', 'hide'], maxLines: 2 }, onEvent: 'war-label-layout',\n  data: months.map((m) => ({ ...m, month: `${m.month} recurring revenue` })),",
  props: {
    resizable: true,
    categoryAxis: {
      overlap: ['wrap', 'stagger', 'rotate', 'hide'],
      maxLines: 2,
    },
    onEvent: 'war-label-layout',
    data: months.map((m) => ({ ...m, month: `${m.month} recurring revenue` })),
  },
});
