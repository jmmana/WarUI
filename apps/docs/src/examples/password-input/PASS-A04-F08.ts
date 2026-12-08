import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A04-F08',
  'Rate limit feedback',
  'retry-after counts down and blocks submission.',
  {
    setup: ({ field, button }) => {
      field.retryAfter = 30;
      button('Wait 5 seconds', () => (field.retryAfter = 5));
    },
  },
);
