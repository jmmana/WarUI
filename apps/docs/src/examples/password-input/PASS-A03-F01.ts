import { describe, passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F01',
  'Password generator',
  'Generate fills a random password, reveals it and logs only its state.',
  {
    attributes: [
      ['generator', 'password'],
      ['revealable', true],
      ['strength-meter', true],
    ],
    setup: ({ field, log }) =>
      field.addEventListener('war-change', () =>
        log(describe(field.diagnostics())),
      ),
  },
);
