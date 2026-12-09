import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A05-F07',
  'Pointer-free alternatives',
  'Hold-to-reveal works with Space or Enter and on-screen keys with arrows.',
  {
    attributes: [
      ['revealable', true],
      ['reveal-mode', 'hold'],
      ['virtual-keyboard', true],
    ],
    sample: 'demo-only-value',
  },
);
