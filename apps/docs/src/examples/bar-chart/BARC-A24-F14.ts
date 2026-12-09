import {
  barChartExample,
  months,
  button,
  createFacetGrid,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F14',
  title: 'Facet Panel Ordering and Header Customization',
  description: 'Order panels and write their headers.',
  expectedBehavior: 'Panels reorder by total or name and show it.',
  code: "  setup: (chart, target) => {\n    chart.remove();\n    const data = ['North', 'South', 'East'].flatMap((region, i) => months.map((m) => ({ ...m, region, sales: m.sales + [0, 30, 15][i]! })));\n    const grid = createFacetGrid(target, { data, field: 'region', valueKey: 'sales', sort: 'total', header: (p) => `${p.name}: ${p.total}`, chart: { categoryKey: 'month' } });\n    button(target, 'By name', () => grid.update({ sort: 'name' }));\n    button(target, 'By total', () => grid.update({ sort: 'total' }));\n  },",
  props: {
    setup: (chart, target) => {
      chart.remove();
      const data = ['North', 'South', 'East'].flatMap((region, i) =>
        months.map((m) => ({ ...m, region, sales: m.sales + [0, 30, 15][i]! })),
      );
      const grid = createFacetGrid(target, {
        data,
        field: 'region',
        valueKey: 'sales',
        sort: 'total',
        header: (p) => `${p.name}: ${p.total}`,
        chart: { categoryKey: 'month' },
      });
      button(target, 'By name', () => grid.update({ sort: 'name' }));
      button(target, 'By total', () => grid.update({ sort: 'total' }));
    },
  },
});
