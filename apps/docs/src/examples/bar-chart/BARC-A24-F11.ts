import {
  barChartExample,
  months,
  note,
  createFacetGrid,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F11',
  title: 'Small Multiples by Facet Field',
  description: 'One panel per value of a field.',
  expectedBehavior:
    'Every panel has the same configuration and its value as title.',
  code: "  setup: (chart, target) => {\n    chart.remove();\n    const data = ['North', 'South', 'East'].flatMap((region, i) => months.map((m) => ({ ...m, region, sales: m.sales - i * 12 })));\n    createFacetGrid(target, { data, field: 'region', valueKey: 'sales', chart: { categoryKey: 'month' }, onPanelClick: (panel) => note(target, `clicked ${panel.name}`) });\n  },",
  props: {
    setup: (chart, target) => {
      chart.remove();
      const data = ['North', 'South', 'East'].flatMap((region, i) =>
        months.map((m) => ({ ...m, region, sales: m.sales - i * 12 })),
      );
      createFacetGrid(target, {
        data,
        field: 'region',
        valueKey: 'sales',
        chart: { categoryKey: 'month' },
        onPanelClick: (panel) => note(target, `clicked ${panel.name}`),
      });
    },
  },
});
