import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F13',
  'Byte-length counting for storage limits',
  'Accented letters and emoji count as several bytes.',
  {
    attributes: [
      ['counter', 'used'],
      ['count-mode', 'byte'],
      ['default-value', 'ñandú 🦆'],
    ],
  },
);
