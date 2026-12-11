import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F02',
  title: 'Severities: error, warning and info',
  description:
    'Three severities, each with its own icon, underline style (wavy for error, dashed for warning, dotted for info) and colour token. The order error > warning > info is used everywhere: gutter, summary, list and navigation.',
  expectedBehavior:
    'Each severity is identifiable by icon and underline style, also in greyscale.',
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
