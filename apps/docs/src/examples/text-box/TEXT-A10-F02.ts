import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F02',
  'Mirrored adornments',
  'Prefix and suffix follow the reading direction.',
  {
    attributes: [
      ['dir', 'rtl'],
      ['label', '\u0627\u0644\u0633\u0639\u0631'],
      ['prefix-text', '\u0645\u0646'],
      ['suffix-text', '\u0631\u064a\u0627\u0644'],
      ['clearable', true],
      ['default-value', '90'],
    ],
  },
);
