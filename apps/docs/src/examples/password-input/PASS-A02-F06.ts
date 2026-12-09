import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F06',
  'Common and breached password check',
  'A built-in list rejects common values and breachCheck adds an asynchronous lookup (simulated here). Try password or leaked-sample.',
  {
    attributes: [
      ['show-rules', true],
      ['check-common', true],
      ['revealable', true],
    ],
    properties: {
      breachCheck: (value) => Promise.resolve(value === 'leaked-sample'),
    },
    sample: 'password',
  },
);
