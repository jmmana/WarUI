import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F08',
  title: 'Announcements of diagnostics changes',
  description:
    "When the set of problems settles after validation, an `aria-live` polite region announces the summary ('2 errors, 1 warning' or 'Syntax looks valid'), throttled so that rapid changes produce one announcement. Navigating to a problem announces its message.",
  expectedBehavior:
    'Only settled results are announced, at most once per throttle window.',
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
