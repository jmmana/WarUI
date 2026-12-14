import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F27',
  title: 'Codemod dry-run report and CI integration',
  description:
    'report() returns a versioned summary with fail-on exit codes and SARIF output.',
  expectedBehavior:
    'The fail-on policy yields exit code 1 when flagged items exist.',
  code: '  // exitCode(report(files), "flagged")',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
    cornerRadius: 4,
  },
});
