import { barChartExample, runBenchmark } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F25',
  title: 'Benchmark harness',
  description: 'Benchmark harness.',
  expectedBehavior: 'Run the scenarios and read the JSON results.',
  code: "  onEvent: 'war-demo', buttons: [['Run benchmark', async (c) => { const results = await runBenchmark(); c.dispatchEvent(new CustomEvent('war-demo', { detail: results.map(({ id, ms, pass }) => ({ id, ms: Math.round(ms), pass })) })); }]],",
  props: {
    onEvent: 'war-demo',
    buttons: [
      [
        'Run benchmark',
        async (c) => {
          const results = await runBenchmark();
          c.dispatchEvent(
            new CustomEvent('war-demo', {
              detail: results.map(({ id, ms, pass }) => ({
                id,
                ms: Math.round(ms),
                pass,
              })),
            }),
          );
        },
      ],
    ],
  },
});
