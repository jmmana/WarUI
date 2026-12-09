import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F23',
  title: 'Localized accessibility strings and RTL navigation',
  description:
    'Accessible strings follow the locale; right-to-left flips arrows.',
  expectedBehavior:
    'Switching language rewrites the summary and mirrors the chart.',
  code: "  locale: 'es', accessibility: {},\n  setup: (chart, target) => {\n    button(target, 'Español', () => { chart.locale = 'es'; chart.textDirection = 'ltr'; });\n    button(target, 'العربية', () => { chart.locale = 'ar'; chart.textDirection = 'rtl'; });\n  },",
  props: {
    locale: 'es',
    accessibility: {},
    setup: (chart, target) => {
      button(target, 'Español', () => {
        chart.locale = 'es';
        chart.textDirection = 'ltr';
      });
      button(target, 'العربية', () => {
        chart.locale = 'ar';
        chart.textDirection = 'rtl';
      });
    },
  },
});
