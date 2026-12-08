import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F06',
  'Numbering systems and digits',
  'Arabic-Indic and other digits typed by the user are normalised to plain digits in the data.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['lang', 'ar'],
      ],
    ],
    readout: (f) => state(f),
    check: { type: '١٢٣४५६', expect: 'value=123-456' },
  },
);
