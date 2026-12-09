import {
  barChartExample,
  months,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F09',
  title: 'Live-region announcements for data and state changes',
  description: 'Data changes are announced, debounced.',
  expectedBehavior: 'Several quick updates give one announcement.',
  code: "  accessibility: { announceUpdates: { debounceMs: 400 }, announcementFormatter: ({ categories }) => `Chart updated, ${categories} months` },\n  onEvent: 'war-announce',\n  setup: (chart, target) => button(target, 'Update data', () => (chart.data = months.map((m) => ({ ...m, sales: m.sales + Math.ceil(Math.random() * 20) })))),",
  props: {
    accessibility: {
      announceUpdates: { debounceMs: 400 },
      announcementFormatter: ({ categories }) =>
        `Chart updated, ${categories} months`,
    },
    onEvent: 'war-announce',
    setup: (chart, target) =>
      button(
        target,
        'Update data',
        () =>
          (chart.data = months.map((m) => ({
            ...m,
            sales: m.sales + Math.ceil(Math.random() * 20),
          }))),
      ),
  },
});
