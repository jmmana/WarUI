import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F12',
  title: 'Loading indicator',
  description: 'A status line shows while loading.',
  expectedBehavior: 'Click a bar: "Loading" appears until the rows arrive.',
  code: '  data: regions, drilldown: { enabled: true, loadChildren: async (datum) => { await new Promise((done) => setTimeout(done, 700)); const { month } = datum as { month: string }; return [{ month: `${month} A`, sales: 30 }, { month: `${month} B`, sales: 55 }]; }, hasChildren: (datum) => !/ [AB]$/.test((datum as { month: string }).month) },',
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
  },
});
