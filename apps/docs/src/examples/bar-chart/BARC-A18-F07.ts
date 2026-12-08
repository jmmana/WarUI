import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F07',
  title: 'Date categories',
  description: 'ISO dates become local month names.',
  expectedBehavior: 'Months are written in French.',
  code: "  data: [{ month: '2026-01-15T23:30:00Z', sales: 42 }, { month: '2026-02-15T23:30:00Z', sales: 78 }, { month: '2026-03-15T23:30:00Z', sales: 61 }], dateOptions: { month: 'short', year: 'numeric' }, locale: 'fr-FR',",
  props: {
    data: [
      { month: '2026-01-15T23:30:00Z', sales: 42 },
      { month: '2026-02-15T23:30:00Z', sales: 78 },
      { month: '2026-03-15T23:30:00Z', sales: 61 },
    ],
    dateOptions: { month: 'short', year: 'numeric' },
    locale: 'fr-FR',
  },
});
