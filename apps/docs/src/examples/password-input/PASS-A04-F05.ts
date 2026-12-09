import { choice } from '../../lib/element-example.js';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A04-F05',
  'Sign-in and sign-up modes',
  'mode sets the autofill purpose.',
  {
    controls: [choice('mode', 'Mode', 'sign-up', ['sign-in', 'sign-up'])],
    setup: ({ field, values, log }) => {
      field.mode = values.mode as 'sign-in' | 'sign-up';
      return field.updateComplete.then(() =>
        log(`autocomplete: ${field.autocomplete}`),
      );
    },
  },
);
