import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F10',
  title: 'Built-in syntax checker: shared checks',
  description:
    'A dependency-free checker that runs on the token stream for every v1 language: unbalanced `()`, `[]` and `{}`, unterminated strings, quoted identifiers and block comments, and characters that are invalid for the language. Each problem has an exact position and a stable code.',
  expectedBehavior:
    'Each sample shows the expected marker at the exact position.',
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
