import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F06',
  title: 'Custom marker symbols',
  description: 'Register SVG path symbols by name.',
  expectedBehavior: 'Markers draw the registered arrow path.',
  code: "  markers: { shape: 'arrow', symbols: { arrow: 'M0.5 0L1 0.6H0.7V1H0.3V0.6H0z' } },",
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    markers: {
      size: 14,
      shape: 'arrow',
      symbols: { arrow: 'M0.5 0L1 0.6H0.7V1H0.3V0.6H0z' },
    },
    setup: (chart, target) => {},
  },
});
