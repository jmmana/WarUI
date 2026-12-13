import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F01',
  title: 'Diagnostics property and marker contract',
  description:
    '`diagnostics` takes an array of markers `{line, column, endLine?, endColumn?, severity, message, code?, source?}` with `severity` `error`, `warning` or `info`. Lines and columns are 1-based and columns count UTF-16 code units.',
  expectedBehavior:
    'Each marker renders on its exact range; editing the JSON updates the view in the same frame.',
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
