import { button, lineChartExample } from '../../lib/line-chart-example.js';

const year = Array.from({ length: 53 }, (_, i) => ({
  month: Date.UTC(2024, 0, 1 + i * 7),
  net: 100 + i * 2 + ((i * 11) % 17),
  cost: 80 + i,
}));

export default lineChartExample({
  featureId: 'LINE-A06-F11',
  title: 'Calendar steps',
  description: 'Weeks, fiscal quarters and label templates.',
  expectedBehavior: 'Ticks start on the chosen weekday or fiscal month.',
  code: `  xAxis: { type: 'time', tickInterval: { unit: 'quarter', step: 1 }, fiscalYearStart: 2 }`,
  props: {
    data: year,
    xAxis: {
      type: 'time',
      tickInterval: { unit: 'quarter', step: 1 },
      fiscalYearStart: 2,
    },
    setup: (chart, target) => {
      button(target, 'Fiscal quarters', () => {
        chart.xAxis = {
          type: 'time',
          tickInterval: { unit: 'quarter', step: 1 },
          fiscalYearStart: 2,
        };
      });
      button(target, 'Every 8 weeks from Sunday', () => {
        chart.xAxis = {
          type: 'time',
          tickInterval: { unit: 'week', step: 8 },
          weekStart: 0,
          labels: { format: '{d} {MMM}' },
        };
      });
    },
  },
});
