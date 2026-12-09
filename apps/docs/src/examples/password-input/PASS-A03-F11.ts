import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F11',
  'Lockout and attempt counters',
  'Each failed attempt lowers the counter until the field locks.',
  {
    attributes: [['max-attempts', '3']],
    setup: ({ field, button }) => {
      button('Fail an attempt', () => field.attempts++);
      button('Reset', () => (field.attempts = 0));
    },
  },
);
