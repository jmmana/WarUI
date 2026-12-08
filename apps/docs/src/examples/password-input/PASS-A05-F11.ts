import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A05-F11',
  'Touch and magnification',
  'Spacious density gives 52px targets and the row wraps when magnified.',
  {
    attributes: [
      ['density', 'spacious'],
      ['revealable', true],
      ['clearable', true],
    ],
    sample: 'demo-only-value',
  },
);
