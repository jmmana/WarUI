import {
  barChartExample,
  button,
  registerBarFormatter,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F21',
  title: 'Custom Tick and Value Formatters',
  description: 'Register formatters by name for ticks and labels.',
  expectedBehavior: 'Values read in thousands, in the chart locale.',
  code: "  showValues: true,\n  setup: (chart, target) => {\n    registerBarFormatter('kilo-demo', (v, { locale }) => `${new Intl.NumberFormat(locale || undefined).format(v)}k`);\n    chart.numberFormat = 'kilo-demo' as 'compact';\n    button(target, 'German', () => (chart.locale = 'de'));\n  },",
  props: {
    showValues: true,
    setup: (chart, target) => {
      registerBarFormatter(
        'kilo-demo',
        (v, { locale }) =>
          `${new Intl.NumberFormat(locale || undefined).format(v)}k`,
      );
      chart.numberFormat = 'kilo-demo' as 'compact';
      button(target, 'German', () => (chart.locale = 'de'));
    },
  },
});
