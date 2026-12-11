import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F26',
  title: 'Accessible announcements during animation',
  description:
    'Data changes are announced once, after a debounce, instead of on every animation frame.',
  expectedBehavior:
    'A burst of updates produces one polite announcement made by the formatter.',
  code: '  accessibility: { announceChanges: true, announceDebounce: 400, announceFormatter: (c) => `${c.categories} bars updated` },',
  props: {
    accessibility: {
      announceChanges: true,
      announceDebounce: 400,
      announceFormatter: (change: { categories: number }) =>
        `${change.categories} bars updated`,
    },
    onEvent: 'war-announce',
    buttons: [
      [
        'Update data',
        (chart: { data: unknown }) =>
          (chart.data = [
            { month: 'Jan', sales: Math.round(Math.random() * 90) },
            { month: 'Feb', sales: Math.round(Math.random() * 90) },
            { month: 'Mar', sales: Math.round(Math.random() * 90) },
          ]),
      ],
    ],
  },
});
