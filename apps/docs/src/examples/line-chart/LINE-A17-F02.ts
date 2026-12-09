import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A17-F02',
  title: 'Enable or disable all animation',
  description: 'Turn the line drawing off.',
  expectedBehavior:
    'With animation off the line is drawn at once and events report a duration of 0.',
  code: '  animation: false,',
  props: {
    animation: false,
    setup: (chart, target) => {
      const out = note(target);
      chart.addEventListener('war-animation-end', (e) =>
        out(`animation-end duration ${(e as CustomEvent).detail.duration}`),
      );
      button(target, 'Animate', () => {
        chart.animation = true;
        chart.data = [...monthly];
      });
      button(target, 'No animation', () => {
        chart.animation = false;
      });
    },
  },
});
