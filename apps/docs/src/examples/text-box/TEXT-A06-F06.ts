import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F06',
  'Remaining-characters counter format',
  'Shows how many characters are left.',
  {
    attributes: [
      ['maxlength', '40'],
      ['counter', 'remaining'],
    ],
  },
);
