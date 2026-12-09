import { choice } from '../../lib/element-example.js';
import { describe, passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F05',
  'Whitespace and trimming rules',
  'Keep spaces, trim them when the edit is committed, or reject them.',
  {
    controls: [
      choice('rule', 'Whitespace', 'trim', ['allow', 'trim', 'reject']),
    ],
    attributes: [['revealable', true]],
    sample: ' spaced value ',
    setup: ({ field, values, log }) => {
      field.whitespace = values.rule as 'allow' | 'trim' | 'reject';
      field.addEventListener('war-change', () =>
        log(describe(field.diagnostics())),
      );
    },
  },
);
