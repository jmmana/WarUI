import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

/** A slow wave with `count` readings. */
const readings = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    month: `${i + 1}`,
    net: Math.round(60 + 40 * Math.sin((i * 9) / count)),
  }));

const look = {
  yField: 'net',
  name: 'Net',
  curve: 'monotone',
  stroke: {
    width: 2,
    dash: [8, 3],
    threshold: {
      value: 60,
      above: 'var(--war-color-danger)',
      below: 'var(--war-color-primary)',
    },
  },
} as const;

export default lineChartExample({
  featureId: 'LINE-A03-F26',
  title: 'SVG or canvas lines',
  description:
    'Lines, dashes, gradients and thresholds look the same on a canvas. Choose `canvas` when there are many points; with `simplify` fewer vertices are drawn, none further than `simplifyTolerance` pixels away. Flowing dashes always stay in SVG. Budget: 200,000 points with `simplify` draw on canvas within 3 seconds on a desktop computer.',
  expectedBehavior:
    'Both renderers draw the same picture; the line below shows the render time.',
  code: `  renderer: 'canvas',\n  series: [{ yField: 'net', simplify: true, simplifyTolerance: 0.5 }]`,
  props: {
    data: readings(1000),
    series: [look],
    markers: { visible: false },
    setup: (chart, target) => {
      let simplify = false;
      let tolerance = 0.5;
      const say = note(target);
      chart.addEventListener('war-render-complete', (event) => {
        const { duration, renderer } = (
          event as CustomEvent<{ duration: number; renderer: string }>
        ).detail;
        say(
          `${renderer}: ${Math.round(duration)} ms, simplify ${simplify ? `${tolerance} px` : 'off'}`,
        );
      });
      const draw = () => {
        chart.series = [{ ...look, simplify, simplifyTolerance: tolerance }];
      };
      button(target, 'SVG / canvas', () => {
        chart.renderer = chart.renderer === 'canvas' ? 'svg' : 'canvas';
      });
      for (const count of [1000, 50_000, 200_000])
        button(target, `${count / 1000}k points`, () => {
          chart.data = readings(count);
        });
      button(target, 'Simplify', () => {
        simplify = !simplify;
        draw();
      });
      for (const next of [0.5, 2])
        button(target, `Tolerance ${next} px`, () => {
          tolerance = next;
          draw();
        });
    },
  },
});
