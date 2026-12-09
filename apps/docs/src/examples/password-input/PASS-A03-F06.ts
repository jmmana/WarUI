import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F06',
  'Passkey and biometric entry point',
  'The button asks the application to start WebAuthn.',
  {
    attributes: [['passkey', true]],
    setup: ({ field, log }) =>
      field.addEventListener('war-passkey-request', () =>
        log('Passkey requested: call navigator.credentials.get() here.'),
      ),
  },
);
