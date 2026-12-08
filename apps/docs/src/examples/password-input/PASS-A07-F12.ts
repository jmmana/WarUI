import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F12',
  'Vertical and complex scripts',
  'vertical uses vertical-rl writing; labels keep complex scripts.',
  {
    attributes: [
      ['vertical', true],
      ['revealable', true],
    ],
    properties: { label: '密码 पासवर्ड', messages: { passwordShow: '表示' } },
  },
);
