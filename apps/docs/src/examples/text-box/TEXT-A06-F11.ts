import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F11',
  'Grapheme-aware counting for emoji',
  'A family emoji counts as one character.',
  {
    attributes: [
      ['counter', 'used'],
      ['maxlength', '5'],
      ['default-value', '👨‍👩‍👧👍🏽'],
    ],
  },
);
