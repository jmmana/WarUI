import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F03',
  'Pattern Matching Validation',
  'A three letter code in capitals is required.',
  {
    attributes: [
      ['pattern', '[A-Z]{3}'],
      ['default-value', 'ab'],
      ['helper-text', 'Three capital letters.'],
    ],
  },
);
