import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

/** Latency-like samples with a wide band and a few spikes. */
function getSamples(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const p50 = 40 + 10 * Math.sin((i / count) * 20);
    const spike = i % 997 === 500 ? 60 : 0;
    return {
      month: `${i}`,
      p50,
      p5: p50 - 8 - ((i * 7) % 11),
      p95: p50 + 8 + ((i * 13) % 17) + spike,
    };
  });
}

export default lineChartExample({
  featureId: 'LINE-A04-F25',
  title: 'Large bands',
  description: 'Thousands of points drawn with what each pixel column shows.',
  expectedBehavior: 'Spikes stay with decimation on or off.',
  code: "  decimation: 'minmax',",
  props: {
    data: getSamples(1000),
    series: [
      {
        id: 'p50',
        yField: 'p50',
        name: 'p50',
        band: { low: 'p5', high: 'p95' },
        decimation: 'minmax',
        decimate: 400,
      },
    ],
    setup: (chart, target) => {
      const say = note(target);
      chart.animation = false;
      chart.markers = { visible: false };
      chart.addEventListener('war-render-complete', (event) => {
        const { duration } = (event as CustomEvent<{ duration: number }>)
          .detail;
        say(`Rendered in ${Math.round(duration)} ms`);
      });
      for (const count of [1000, 10000, 50000])
        button(target, `${count} points`, () => {
          chart.data = getSamples(count);
        });
      button(target, 'Toggle decimation', () => {
        chart.series = chart.series!.map((s) => ({
          ...s,
          decimation: s.decimation === 'minmax' ? 'none' : 'minmax',
        }));
      });
    },
  },
});
