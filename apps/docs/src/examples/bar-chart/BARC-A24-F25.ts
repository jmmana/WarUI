import {
  barChartExample,
  months,
  createFacetGrid,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F25',
  title: 'Keyboard Navigation and Data Table Fallback for Composite Views',
  description: 'Composite views keep keyboard access and a data table.',
  expectedBehavior:
    'Tab moves between panels, arrows move within one, and each has a table toggle.',
  code: "  setup: (chart, target) => {\n    chart.remove();\n    const data = ['North', 'South'].flatMap((region, i) => months.map((m) => ({ ...m, region, sales: m.sales + i * 10 })));\n    createFacetGrid(target, { data, field: 'region', valueKey: 'sales', chart: { categoryKey: 'month', tableToggle: true } });\n  },",
  props: {
    setup: (chart, target) => {
      chart.remove();
      const data = ['North', 'South'].flatMap((region, i) =>
        months.map((m) => ({ ...m, region, sales: m.sales + i * 10 })),
      );
      createFacetGrid(target, {
        data,
        field: 'region',
        valueKey: 'sales',
        chart: { categoryKey: 'month', tableToggle: true },
      });
    },
  },
});
