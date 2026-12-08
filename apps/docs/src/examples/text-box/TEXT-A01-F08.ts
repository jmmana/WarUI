import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F08',
  'Number-as-text mode',
  'Only digits are accepted and a numeric keyboard is requested, yet the value stays text and keeps leading zeros.',
  {
    attributes: [
      ['inputmode', 'numeric'],
      ['allowed-chars', '[0-9]'],
      ['default-value', '007'],
    ],
  },
);
