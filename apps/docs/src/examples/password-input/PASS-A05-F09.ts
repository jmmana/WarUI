import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A05-F09',
  'High contrast and forced colours',
  'In forced colours the meter uses system colours; emulate it in developer tools.',
  {
    attributes: [
      ['strength-meter', true],
      ['show-rules', true],
      ['minlength', '8'],
    ],
    sample: 'sunshine7',
  },
);
