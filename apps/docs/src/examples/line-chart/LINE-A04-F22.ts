import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

/** Twelve months of a forecast with its band. */
const forecast = (random: () => number) =>
  Array.from({ length: 12 }, (_, i) => {
    const net = Math.round(40 + i * 4 + random() * 30);
    return { month: `${i + 1}`, net, low: net - 12, high: net + 12 };
  });

export default lineChartExample({
  featureId: 'LINE-A04-F22',
  title: 'Animated fill transitions',
  description:
    'Areas and bands grow on the first render and morph to new data. With reduced motion they change at once.',
  expectedBehavior:
    'Randomize data: the fills move to their new shape; the event is reported once.',
  code: `  series: [{ yField: 'net', area: true, band: { low: 'low', high: 'high' } }],\n  animation: { duration: 600, easing: 'ease-out' }`,
  props: {
    data: forecast(() => 0.5),
    series: [
      {
        yField: 'net',
        name: 'Forecast',
        area: true,
        band: { low: 'low', high: 'high' },
      },
    ],
    animation: { duration: 600 },
    setup: (chart, target) => {
      let duration = 600;
      let easing: 'linear' | 'ease-out' = 'ease-out';
      const say = note(target);
      chart.addEventListener('war-animation-end', () => {
        say(`animation ended: ${duration} ms, ${easing}`);
      });
      const apply = () => {
        chart.animation = { duration, easing };
      };
      button(target, 'Randomize data', () => {
        chart.updateData(forecast(Math.random));
      });
      for (const next of [200, 600, 2000])
        button(target, `${next} ms`, () => {
          duration = next;
          apply();
        });
      for (const next of ['linear', 'ease-out'] as const)
        button(target, next, () => {
          easing = next;
          apply();
        });
    },
  },
});
