import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F08',
  'Verification code field',
  'Boxes advance as they fill and war-complete fires.',
  {
    attributes: [
      ['label', 'Verification code'],
      ['pattern', 'otp'],
      ['length', '6'],
    ],
  },
);
