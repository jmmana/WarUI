import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F18',
  'IME-safe limit',
  'The limit is applied when composition ends, not in the middle of it.',
  {
    attributes: [
      ['counter', 'used'],
      ['maxlength', '10'],
    ],
  },
);
