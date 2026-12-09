import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F07',
  'Copy-to-clipboard action',
  'The copy button writes the text to the clipboard and announces Copied.',
  {
    attributes: [
      ['copyable', true],
      ['default-value', 'npm i @warlockcode/warui'],
    ],
  },
);
