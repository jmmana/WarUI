import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F09',
  title: 'Validation status badge with slot',
  description:
    "A header badge shows the validation state: `not-checked`, `checking`, `valid` ('Syntax looks valid'), `warnings` or `errors`. The `status` slot lets the host replace it with its own badge, for example 'Verified by server'.",
  expectedBehavior:
    'The badge goes through checking to its final state; slotted content replaces the default badge.',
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
