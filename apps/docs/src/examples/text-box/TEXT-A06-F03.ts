import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F03',
  'Soft mode: allow input beyond the limit',
  'The text may pass the limit; the counter turns to the over state.',
  {
    attributes: [
      ['maxlength', '10'],
      ['max-length-mode', 'flag'],
      ['counter', 'used'],
      ['default-value', 'This is over'],
    ],
  },
);
