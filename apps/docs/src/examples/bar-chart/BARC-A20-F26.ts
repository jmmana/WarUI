import {
  barChartExample,
  runBenchmark,
  regressions,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F26',
  title: 'Regression gate',
  description: 'Regression gate.',
  expectedBehavior: 'Compare results with budgets as CI does.',
  code: "  onEvent: 'war-demo', buttons: [['Check budgets', async (c) => { const results = await runBenchmark(['render-100', 'update-100']); c.dispatchEvent(new CustomEvent('war-demo', { detail: regressions(results, { 'render-100': 100 }, 0.2) })); }]],",
  props: {
    onEvent: 'war-demo',
    buttons: [
      [
        'Check budgets',
        async (c) => {
          const results = await runBenchmark(['render-100', 'update-100']);
          c.dispatchEvent(
            new CustomEvent('war-demo', {
              detail: regressions(results, { 'render-100': 100 }, 0.2),
            }),
          );
        },
      ],
    ],
  },
});
