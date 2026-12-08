import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F03',
  'Mirrored label and helper',
  'The floating label and helper text align to the right in RTL.',
  {
    attributes: [
      ['dir', 'rtl'],
      ['label', '\u0627\u0644\u0627\u0633\u0645'],
      ['label-placement', 'floating'],
      ['helper-text', '\u0627\u0643\u062a\u0628 \u0627\u0633\u0645\u0643'],
    ],
  },
);
