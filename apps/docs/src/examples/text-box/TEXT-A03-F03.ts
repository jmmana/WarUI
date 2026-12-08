import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F03',
  'Unit labels',
  'A unit label stays next to the number while the value holds only the digits.',
  {
    attributes: [
      ['suffix-text', 'kg'],
      ['allowed-chars', '[0-9.]'],
      ['inputmode', 'decimal'],
      ['default-value', '72'],
    ],
  },
);
