import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A05-F08',
  'Tooltips and hover content',
  'Help opens on hover, focus or click and closes with Escape.',
  {
    attributes: [
      ['help', 'Four unrelated words are easy to remember and hard to guess.'],
    ],
  },
);
