import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F15',
  title: 'Race-safe drilling',
  description: 'A newer drill aborts the pending one.',
  expectedBehavior: 'Click one bar and at once another: only the last opens.',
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
