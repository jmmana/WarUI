import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F01',
  'Hard maxLength enforcement while typing',
  'Characters beyond ten are not accepted.',
  {
    attributes: [
      ['maxlength', '10'],
      ['counter', 'used'],
    ],
  },
);
