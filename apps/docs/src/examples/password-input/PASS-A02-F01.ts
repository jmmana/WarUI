import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F01',
  'Strength meter',
  'Type: a four step meter and its text follow the value.',
  {
    attributes: [
      ['strength-meter', true],
      ['revealable', true],
    ],
    sample: 'sunshine7',
  },
);
