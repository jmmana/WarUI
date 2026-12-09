import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F04',
  'dir=auto content',
  'Hebrew or Arabic text aligns right, English left.',
  {
    attributes: [
      ['text-direction', 'auto'],
      ['default-value', '\u05e9\u05dc\u05d5\u05dd world'],
    ],
  },
);
