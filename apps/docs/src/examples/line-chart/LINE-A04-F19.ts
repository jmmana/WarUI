import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F19',
  title: 'Fill layers',
  description:
    'Fills are below lines; layer above to overlay. A blend mode the browser does not support draws as normal; fills are SVG with every renderer.',
  expectedBehavior: 'Net fill is drawn above the lines.',
  code: "  area: { layer: 'above' },",
  props: {
    series: [
      { yField: 'net', name: 'Net', area: { layer: 'above', opacity: 0.15 } },
      { yField: 'cost', name: 'Cost', area: true },
    ],
    setup: (chart, target) => {
      button(target, 'Grid over fills', () => {
        const isUnder = chart.plot?.fillLayer === 'belowGrid';
        chart.plot = { fillLayer: isUnder ? 'aboveGrid' : 'belowGrid' };
      });
    },
  },
});
