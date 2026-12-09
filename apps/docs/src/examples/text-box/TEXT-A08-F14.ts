import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F14',
  'One-time-code entry support',
  'Numeric keyboard, one-time-code autofill and a six digit mask.',
  {
    attributes: [
      ['autocomplete', 'one-time-code'],
      ['inputmode', 'numeric'],
      ['mask', '999999'],
    ],
  },
);
