import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F15',
  'Caret preservation during reformatting',
  'Type in the middle of a formatted number; the caret stays beside the character you typed.',
  {
    attributes: [
      ['mask', '9999 9999 9999 9999'],
      ['default-value', '1234 5678 9012 3456'],
    ],
  },
);
