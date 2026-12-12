import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F25',
  title: 'Locale-aware export and copy',
  description:
    'exportCSV() takes localeNumbers, delimiter and translateHeaders.',
  expectedBehavior:
    "The preview shows ';' as delimiter and comma decimals in fr-FR when locale numbers are on.",
  code: "  // chart.exportCSV({ localeNumbers: true, delimiter: 'auto', translateHeaders: true })",
  props: {
    data: [
      { month: 'Jan', sales: 1234.5 },
      { month: 'Feb', sales: 987.25 },
    ],
    locale: 'fr-FR',
    messages: { 'header.month': 'Mois', 'header.Value': 'Valeur' },
    setup(
      chart: HTMLElement & { exportCSV: (o: object) => string },
      target: HTMLElement,
    ) {
      const out = target.ownerDocument.createElement('pre');
      out.textContent = chart.exportCSV({
        localeNumbers: true,
        delimiter: 'auto',
        translateHeaders: true,
      });
      target.append(out);
    },
  },
});
