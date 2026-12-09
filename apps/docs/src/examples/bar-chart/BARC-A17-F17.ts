import {
  barChartExample,
  months,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F17',
  title: 'Reduced-motion respect',
  description:
    'Reduced motion renders the final state; animations can be paused.',
  expectedBehavior: 'With the system setting on, bars do not grow.',
  code: "  animation: { duration: 6000 },\n  setup: (chart, target) => {\n    button(target, 'Pause', () => chart.pauseAnimations());\n    button(target, 'Resume', () => chart.resumeAnimations());\n    button(target, 'Replay', () => (chart.data = months.map((m) => ({ ...m, sales: 110 - m.sales }))));\n  },",
  props: {
    animation: { duration: 6000 },
    setup: (chart, target) => {
      button(target, 'Pause', () => chart.pauseAnimations());
      button(target, 'Resume', () => chart.resumeAnimations());
      button(
        target,
        'Replay',
        () =>
          (chart.data = months.map((m) => ({ ...m, sales: 110 - m.sales }))),
      );
    },
  },
});
