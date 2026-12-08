import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A03-F19',
  'RTL mirroring and bidi affixes',
  'Affixes swap sides in RTL and stay readable thanks to bidi isolation.',
  {
    attributes: [
      ['dir', 'rtl'],
      ['label', '\u0627\u0644\u0645\u0628\u0644\u063a'],
      ['prefix-text', 'USD'],
      ['suffix-text', '.00'],
      ['clearable', true],
      ['default-value', '250'],
    ],
  },
);
