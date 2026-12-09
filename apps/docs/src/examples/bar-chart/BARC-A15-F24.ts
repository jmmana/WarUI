import {
  barChartExample,
  months,
  createBarChartModel,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F24',
  title: 'Headless Mode',
  description: '`createBarChartModel` returns geometry to draw yourself.',
  expectedBehavior:
    'The hand-drawn SVG below has the same bars as the chart, with their ARIA props.',
  code: "  setup: (chart, target) => {\n    const model = createBarChartModel({ data: months, categoryKey: 'month', series: [{ key: 'sales' }], width: 600, height: 300 });\n    const page = target.ownerDocument;\n    const svg = page.createElementNS('http://www.w3.org/2000/svg', 'svg');\n    for (const [k, v] of Object.entries(model.getRootProps())) svg.setAttribute(k, String(v));\n    model.bars.forEach((_, i) => {\n      const rect = page.createElementNS('http://www.w3.org/2000/svg', 'rect');\n      for (const [k, v] of Object.entries(model.getBarProps(i))) rect.setAttribute(k, String(v));\n      svg.append(rect);\n    });\n    target.append(svg);\n  },",
  props: {
    setup: (chart, target) => {
      const model = createBarChartModel({
        data: months,
        categoryKey: 'month',
        series: [{ key: 'sales' }],
        width: 600,
        height: 300,
      });
      const page = target.ownerDocument;
      const svg = page.createElementNS('http://www.w3.org/2000/svg', 'svg');
      for (const [k, v] of Object.entries(model.getRootProps()))
        svg.setAttribute(k, String(v));
      model.bars.forEach((_, i) => {
        const rect = page.createElementNS('http://www.w3.org/2000/svg', 'rect');
        for (const [k, v] of Object.entries(model.getBarProps(i)))
          rect.setAttribute(k, String(v));
        svg.append(rect);
      });
      target.append(svg);
    },
  },
});
