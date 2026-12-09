import { barChartExample, button, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F12',
  title: 'Tooltips and Localized Tool Labels',
  description:
    'Tool labels follow `locale` and can be overridden; tooltips have a delay.',
  expectedBehavior:
    'Hover or focus a tool to see its tooltip; switching locale renames every tool.',
  code: "  data: days, locale: 'es', toolbar: { tooltip: { delay: 200 }, labels: { reset: 'Volver al inicio' } },\n  setup: (chart, target) => button(target, 'Switch locale', () => (chart.locale = chart.locale === 'es' ? 'en' : 'es')),",
  props: {
    data: days,
    locale: 'es',
    toolbar: { tooltip: { delay: 200 }, labels: { reset: 'Volver al inicio' } },
    setup: (chart, target) =>
      button(
        target,
        'Switch locale',
        () => (chart.locale = chart.locale === 'es' ? 'en' : 'es'),
      ),
  },
});
