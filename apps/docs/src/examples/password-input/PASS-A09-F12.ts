import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F12',
  'Visual regression and diagnostics',
  'A fixed state for screenshots plus a secret-free diagnostics snapshot.',
  {
    attributes: [
      ['strength-meter', true],
      ['show-rules', true],
      ['policy', 'classic'],
    ],
    sample: 'Sunshine7',
    setup: ({ field, button, log }) => {
      button('Diagnostics', () => log(JSON.stringify(field.diagnostics())));
    },
  },
);
