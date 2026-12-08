import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F09',
  'Word limits (maxWords) in hard and soft modes',
  'More than five words marks the counter over and the field invalid.',
  {
    attributes: [
      ['counter', 'used'],
      ['count-mode', 'word'],
      ['max-words', '5'],
      ['default-value', 'one two three four five six'],
    ],
  },
);
