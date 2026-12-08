import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A06-F19',
  'Whitespace and line break rules',
  'Spaces and line breaks do not count here.',
  {
    attributes: [
      ['counter', 'used'],
      ['maxlength', '10'],
      ['multiline', true],
      ['ignore-whitespace', true],
    ],
  },
);
