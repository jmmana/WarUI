import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F15',
  'Graduated warning states near the limit',
  'The counter is neutral, then warns at 90 percent, then turns to the over state.',
  {
    attributes: [
      ['maxlength', '10'],
      ['max-length-mode', 'flag'],
      ['counter', 'used'],
      ['default-value', '123456789'],
    ],
  },
);
