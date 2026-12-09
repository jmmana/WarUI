import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F09',
  title: 'Other calendars',
  description: 'Calendars follow the options.',
  expectedBehavior: 'Dates use the Persian calendar.',
  code: "  data: [{ month: '2026-01-15T23:30:00Z', sales: 42 }, { month: '2026-02-15T23:30:00Z', sales: 78 }, { month: '2026-03-15T23:30:00Z', sales: 61 }], dateOptions: { month: 'long', calendar: 'persian' }, locale: 'en-US',",
  props: {
    data: [
      { month: '2026-01-15T23:30:00Z', sales: 42 },
      { month: '2026-02-15T23:30:00Z', sales: 78 },
      { month: '2026-03-15T23:30:00Z', sales: 61 },
    ],
    dateOptions: { month: 'long', calendar: 'persian' },
    locale: 'en-US',
  },
});
