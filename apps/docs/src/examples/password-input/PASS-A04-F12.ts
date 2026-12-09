import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A04-F12',
  'Analytics-free hooks',
  'war-action names the control used and carries nothing else; nothing is sent anywhere.',
  {
    attributes: [
      ['clearable', true],
      ['generator', 'password'],
    ],
    setup: ({ field, log }) =>
      field.addEventListener('war-action', (event) =>
        log(JSON.stringify((event as CustomEvent<unknown>).detail)),
      ),
  },
);
