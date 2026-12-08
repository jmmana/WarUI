import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F08',
  title: 'Time zones',
  description: 'Dates are shown in the chosen zone.',
  expectedBehavior: 'In Tokyo the late UTC dates fall on the next day.',
  code: "  data: [{ month: '2026-01-15T23:30:00Z', sales: 42 }, { month: '2026-02-15T23:30:00Z', sales: 78 }, { month: '2026-03-15T23:30:00Z', sales: 61 }], dateOptions: { day: 'numeric', month: 'short', timeZone: 'Asia/Tokyo' },",
  props: {
    data: [
      { month: '2026-01-15T23:30:00Z', sales: 42 },
      { month: '2026-02-15T23:30:00Z', sales: 78 },
      { month: '2026-03-15T23:30:00Z', sales: 61 },
    ],
    dateOptions: { day: 'numeric', month: 'short', timeZone: 'Asia/Tokyo' },
  },
});
