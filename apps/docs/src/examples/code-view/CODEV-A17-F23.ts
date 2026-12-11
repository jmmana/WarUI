import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F23',
  title: 'Honesty rule and documented limits',
  description:
    "The built-in checker only reports 'Syntax looks valid' or concrete problems. It never claims that the query is correct, safe, efficient or will run, and that wording rule applies to every built-in string, status and announcement.",
  expectedBehavior:
    "The badge says 'Syntax looks valid'; the linked limits page explains what that means.",
  controls: [],
  code: samples.broken,
  attributes: [],
  configure(view) {
    view.diagnostics = [
      {
        line: 1,
        column: 8,
        endLine: 1,
        endColumn: 10,
        severity: 'warning',
        message: 'Host note on this column',
        code: 'HOST001',
        source: 'demo',
      },
    ];
  },
});
