import { describe, passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F12',
  'Testing utilities per framework',
  'passwordInputHarness types, presses and reads state without returning the value.',
  {
    attributes: [
      ['generator', 'password'],
      ['strength-meter', true],
    ],
    setup: async ({ field, button, log }) => {
      const { passwordInputHarness } = await import('@warlockcode/warui');
      const harness = passwordInputHarness(field);
      button('Run harness', () => {
        void harness
          .type('harness-sample')
          .then(() => log(describe(harness.state())));
      });
    },
  },
);
