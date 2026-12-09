import {
  barChartExample,
  months,
  button,
  createFacetGrid,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F26',
  title: 'Export Composite Views as a Single Image or SVG',
  description: 'All panels export as one SVG.',
  expectedBehavior:
    'The preview holds every panel and its title, with real text.',
  code: "  setup: (chart, target) => {\n    chart.remove();\n    const data = ['North', 'South'].flatMap((region, i) => months.map((m) => ({ ...m, region, sales: m.sales + i * 10 })));\n    const grid = createFacetGrid(target, { data, field: 'region', valueKey: 'sales', chart: { categoryKey: 'month' } });\n    const image = target.ownerDocument.createElement('img');\n    image.alt = 'Composite export';\n    image.style.maxWidth = '100%';\n    button(target, 'Export composite', () => (image.src = `data:image/svg+xml,${encodeURIComponent(grid.toSVG())}`));\n    target.append(image);\n  },",
  props: {
    setup: (chart, target) => {
      chart.remove();
      const data = ['North', 'South'].flatMap((region, i) =>
        months.map((m) => ({ ...m, region, sales: m.sales + i * 10 })),
      );
      const grid = createFacetGrid(target, {
        data,
        field: 'region',
        valueKey: 'sales',
        chart: { categoryKey: 'month' },
      });
      const image = target.ownerDocument.createElement('img');
      image.alt = 'Composite export';
      image.style.maxWidth = '100%';
      button(
        target,
        'Export composite',
        () =>
          (image.src = `data:image/svg+xml,${encodeURIComponent(grid.toSVG())}`),
      );
      target.append(image);
    },
  },
});
