import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A04-F09',
  'Two-step sign-in hand-off',
  'Continue or Enter emits war-continue once the value is valid.',
  {
    attributes: [
      ['two-step', true],
      ['required', true],
    ],
    setup: ({ field, log }) =>
      field.addEventListener('war-continue', () =>
        log('Step one complete: show the code field.'),
      ),
  },
);
