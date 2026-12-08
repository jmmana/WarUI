import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F12',
  'Peek at confirm mismatch',
  'Reveal the fields to see the position of the first difference.',
  {
    attributes: [
      ['confirm', true],
      ['revealable', true],
    ],
    sample: 'orchid-valley',
  },
);
