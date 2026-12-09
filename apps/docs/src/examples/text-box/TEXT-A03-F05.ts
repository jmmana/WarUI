import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F05',
  'Clear button',
  'The clear button appears while there is text, empties the field and returns the focus.',
  {
    attributes: [
      ['clearable', true],
      ['default-value', 'Clear me'],
    ],
  },
);
