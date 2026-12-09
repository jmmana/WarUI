import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F01',
  'Right-to-left mirroring',
  'Layout mirrors under dir="rtl".',
  {
    attributes: [
      ['dir', 'rtl'],
      ['revealable', true],
      ['clearable', true],
      ['strength-meter', true],
    ],
    sample: 'sunshine7',
  },
);
