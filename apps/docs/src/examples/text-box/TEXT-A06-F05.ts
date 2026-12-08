import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F05',
  "Character counter in 'used' format",
  'Shows used and maximum characters.',
  {
    attributes: [
      ['maxlength', '40'],
      ['counter', 'used'],
    ],
  },
);
