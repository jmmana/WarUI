import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F07',
  'Virtual keyboard',
  'On-screen keys with Shift, Delete and arrow key navigation.',
  {
    attributes: [
      ['virtual-keyboard', true],
      ['revealable', true],
    ],
  },
);
