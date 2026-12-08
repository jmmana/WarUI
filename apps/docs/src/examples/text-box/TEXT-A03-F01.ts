import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F01',
  'Prefix and suffix text',
  'Static text sits before and after the editable text without becoming part of the value.',
  {
    attributes: [
      ['prefix-text', 'https://'],
      ['suffix-text', '.com'],
      ['default-value', 'warlock'],
    ],
  },
);
