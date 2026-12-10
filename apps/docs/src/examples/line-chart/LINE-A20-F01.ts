import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A20-F01',
  title: 'Accessible name and chart role',
  description: 'The chart has a name and a role.',
  expectedBehavior:
    'The svg has an accessible name, a role and a hidden data table; decorative parts are hidden.',
  code: "  accessibility: { label: 'Monthly net sales and cost' },",
  props: {
    accessibility: { label: 'Monthly net sales and cost' },
    setup: (chart, target) => {
      const out = note(target);
      chart.addEventListener('war-a11y-warning', (e) =>
        out(`a11y warning: ${(e as CustomEvent).detail.code}`),
      );
      button(target, 'Remove the name', () => {
        chart.accessibility = undefined;
        chart.label = '';
      });
    },
  },
});
