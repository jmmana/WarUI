import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F12',
  title: 'Series groups',
  description: 'Groups are legend sections that toggle as a whole.',
  expectedBehavior: 'Clicking a group heading toggles its members.',
  code: "  series: [{ yField: 'net', group: 'Revenue' }, { yField: 'cost', group: 'Spend' }],",
  props: {
    series: [
      { yField: 'net', name: 'Net', group: 'Revenue' },
      { yField: 'cost', name: 'Cost', group: 'Spend' },
      {
        yField: 'net',
        id: 'net2',
        name: 'Net copy',
        group: 'Revenue',
        curve: 'stepAfter',
      },
    ],
    setup: (chart, target) => {},
  },
});
