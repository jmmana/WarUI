import {
  barChartExample,
  months,
  button,
  createFacetGrid,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F13',
  title: 'Responsive Facet Wrap and Two-Field Facet Grid',
  description: 'Panels wrap to the width, or form a grid of two fields.',
  expectedBehavior:
    'Narrow the page to change columns; the grid has row and column names.',
  code: "  setup: (chart, target) => {\n    chart.remove();\n    const data = ['2025', '2026'].flatMap((year) => ['North', 'South'].flatMap((region, i) => months.map((m) => ({ ...m, year, region, sales: m.sales + i * 9 }))));\n    const grid = createFacetGrid(target, { data, field: 'region', valueKey: 'sales', minPanelWidth: 200, chart: { categoryKey: 'month', aggregate: 'sum' } });\n    button(target, 'Year by region', () => grid.update({ rowField: 'year' }));\n  },",
  props: {
    setup: (chart, target) => {
      chart.remove();
      const data = ['2025', '2026'].flatMap((year) =>
        ['North', 'South'].flatMap((region, i) =>
          months.map((m) => ({ ...m, year, region, sales: m.sales + i * 9 })),
        ),
      );
      const grid = createFacetGrid(target, {
        data,
        field: 'region',
        valueKey: 'sales',
        minPanelWidth: 200,
        chart: { categoryKey: 'month', aggregate: 'sum' },
      });
      button(target, 'Year by region', () => grid.update({ rowField: 'year' }));
    },
  },
});
