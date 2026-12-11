import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F21',
  title: 'Public stress benchmark and regression gates',
  description: 'Reproducible scenarios with thresholds that block regressions.',
  expectedBehavior:
    'Pick a scenario to run it. The same scenarios and thresholds run in CI; failures list what exceeded its gate.',
  controls: [
    choice('scenario', 'Scenario', 'burst', [
      'steady',
      'burst',
      'soak',
      'cycles',
    ]),
  ],
  code: "const result = runToastBenchmark('burst');\ncheckToastBenchmark(result);",
  run({ button, log, values }) {
    button('Run scenario', async () => {
      const { runToastBenchmark, checkToastBenchmark } =
        await import('@warlockcode/warui');
      const result = runToastBenchmark(
        String(values.scenario) as 'steady' | 'burst' | 'soak' | 'cycles',
      );
      log(JSON.stringify(result));
      const failures = checkToastBenchmark(result);
      log(failures.length === 0 ? 'gates passed' : failures.join('\n'));
    });
  },
});
