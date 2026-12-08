import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F14',
  title: 'Child cache',
  description: 'Loaded children are reused until cleared.',
  expectedBehavior:
    'Drill, go back, drill again: instant. Clear the cache to reload.',
  code: "  data: regions, drilldown: { enabled: true, loadChildren: async (datum) => { await new Promise((done) => setTimeout(done, 700)); const { month } = datum as { month: string }; return [{ month: `${month} A`, sales: 30 }, { month: `${month} B`, sales: 55 }]; }, hasChildren: (datum) => !/ [AB]$/.test((datum as { month: string }).month) }, buttons: [['Clear cache', (c) => c.clearDrillCache()]],",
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
    buttons: [['Clear cache', (c) => c.clearDrillCache()]],
  },
});
