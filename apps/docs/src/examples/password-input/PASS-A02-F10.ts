import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F10',
  'Confirm password field',
  'A second field must match before the control is valid.',
  {
    attributes: [
      ['confirm', true],
      ['revealable', true],
      ['autocomplete', 'new-password'],
    ],
    sample: 'meadow-lantern',
  },
);
