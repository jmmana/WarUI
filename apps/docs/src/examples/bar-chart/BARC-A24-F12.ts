import {
  barChartExample,
  months,
  button,
  createFacetGrid,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F12',
  title: 'Shared vs Independent Scales Across Facets',
  description: 'Shared or independent value scales.',
  expectedBehavior:
    'Shared makes small regions look flat; independent stretches each and marks it.',
  code: "  setup: (chart, target) => {\n    chart.remove();\n    const data = ['North', 'Islands'].flatMap((region, i) => months.map((m) => ({ ...m, region, sales: i ? m.sales / 10 : m.sales })));\n    let scale: 'shared' | 'independent' = 'shared';\n    const grid = createFacetGrid(target, { data, field: 'region', valueKey: 'sales', scale, chart: { categoryKey: 'month' } });\n    button(target, 'Toggle scale', () => grid.update({ scale: (scale = scale === 'shared' ? 'independent' : 'shared') }));\n  },",
  props: {
    setup: (chart, target) => {
      chart.remove();
      const data = ['North', 'Islands'].flatMap((region, i) =>
        months.map((m) => ({
          ...m,
          region,
          sales: i ? m.sales / 10 : m.sales,
        })),
      );
      let scale: 'shared' | 'independent' = 'shared';
      const grid = createFacetGrid(target, {
        data,
        field: 'region',
        valueKey: 'sales',
        scale,
        chart: { categoryKey: 'month' },
      });
      button(target, 'Toggle scale', () =>
        grid.update({
          scale: (scale = scale === 'shared' ? 'independent' : 'shared'),
        }),
      );
    },
  },
});
