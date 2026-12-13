import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F03',
  title: 'Squiggly underlines',
  description:
    "Each marker draws an underline over its exact range using CSS text decoration on the affected token spans, so selection, copy and wrapping are unaffected. Zero-width ranges (for example 'missing FROM here') draw a small marker at the column.",
  expectedBehavior:
    'Underlines match the ranges exactly, including across wrapped rows.',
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
