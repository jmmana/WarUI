import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F11',
  'Grapheme-aware limit',
  'A family emoji counts as one character.',
  {
    attributes: [
      ['counter', 'used'],
      ['maxlength', '5'],
    ],
  },
);
