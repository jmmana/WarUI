import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F09',
  'Multiline textarea with rows and cols',
  'A textarea 3 rows high and 30 columns wide.',
  {
    attributes: [
      ['multiline', true],
      ['rows', '3'],
      ['cols', '30'],
    ],
  },
);
