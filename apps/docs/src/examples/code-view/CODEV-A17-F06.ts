import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F06',
  title: 'Summary count and problems list',
  description:
    "The header shows a summary such as '2 errors, 1 warning'. Activating it opens a list of problems in document order; choosing one reveals and focuses its range and opens its tooltip.",
  expectedBehavior:
    'The summary updates with the markers; choosing a list item reveals it.',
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
