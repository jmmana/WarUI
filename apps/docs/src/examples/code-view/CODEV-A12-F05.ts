import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A12-F05',
  title: 'Validation of highlighter and validator output',
  description:
    'Output from plugins is validated before rendering: tokens from a `highlighter` are clamped to the text bounds, sorted, made non-overlapping and limited to the known category and modifier lists; diagnostics from a `validator` are clamped to valid positions and their messages are text. Invalid output is dropped with one dev warning and the built-in result is used instead.',
  expectedBehavior:
    'The viewer renders correctly with the built-in tokens and logs one warning.',
  controls: [],
  code: samples.hostile,
  attributes: [['line-numbers', true]],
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
