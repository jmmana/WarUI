import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F11',
  title: 'Async children',
  description: 'Children load when a bar is clicked.',
  expectedBehavior: 'Click a bar and wait.',
  code: "  data: regions, drilldown: { enabled: true, loadChildren: async (datum) => { await new Promise((done) => setTimeout(done, 700)); const { month } = datum as { month: string }; return [{ month: `${month} A`, sales: 30 }, { month: `${month} B`, sales: 55 }]; }, hasChildren: (datum) => !/ [AB]$/.test((datum as { month: string }).month) }, onEvent: 'war-drill-down',",
  props: {
    data: regions,
    drilldown: {
      enabled: true,
      loadChildren: async (datum) => {
        await new Promise((done) => setTimeout(done, 700));
        const { month } = datum as { month: string };
        return [
          { month: `${month} A`, sales: 30 },
          { month: `${month} B`, sales: 55 },
        ];
      },
      hasChildren: (datum) =>
        !/ [AB]$/.test((datum as { month: string }).month),
    },
    onEvent: 'war-drill-down',
  },
});
