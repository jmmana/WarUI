import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F07',
  'Plural-aware messages',
  'One attempt and several attempts use different forms.',
  {
    attributes: [['max-attempts', '4']],
    setup: ({ field, button }) => {
      field.attempts = 2;
      button('Use one attempt', () => field.attempts++);
    },
  },
);
