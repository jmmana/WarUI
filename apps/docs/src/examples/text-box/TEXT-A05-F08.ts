import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A05-F08',
  'IBAN mask and checksum',
  'Type DE89370400440532013000: grouped by four, cut to the country length and checked with mod 97.',
  {
    attributes: [
      ['mask-type', 'iban'],
      ['label', 'IBAN'],
    ],
  },
);
