import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F08',
  'Word counter',
  'Counts words instead of characters.',
  {
    attributes: [
      ['counter', 'used'],
      ['count-mode', 'word'],
      ['default-value', 'one two three'],
    ],
  },
);
