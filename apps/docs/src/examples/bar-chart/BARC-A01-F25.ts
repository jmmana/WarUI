import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F25',
  title: 'Large dataset rendering budget',
  description:
    'Thousands of bars are thinned to what the width can show; min-max keeps the peaks.',
  expectedBehavior:
    'The overlay shows the render time and the number of drawn elements.',
  code: "  thinning: true, thinningStrategy: 'min-max', onRenderComplete: (s) => console.log(s.duration, s.elements),",
  props: {
    data: Array.from({ length: 10000 }, (_, i) => ({
      month: `c${i}`,
      sales: 20 + ((i * 7919) % 80),
    })),
    thinning: true,
    thinningStrategy: 'min-max',
    setup(
      chart: HTMLElement & { onRenderComplete?: unknown },
      target: HTMLElement,
    ) {
      const out = target.ownerDocument.createElement('output');
      target.append(out);
      chart.onRenderComplete = (s: { duration: number; elements: number }) => {
        out.textContent = `${s.elements} elements in ${s.duration.toFixed(1)} ms`;
      };
    },
  },
});
