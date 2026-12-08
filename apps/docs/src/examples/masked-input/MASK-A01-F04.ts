import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F04',
  'Prefix and suffix text',
  'The country code and unit are shown as fixed text that cannot be selected, and the form value can include them.',
  {
    fields: [
      [
        ['mask', '999 999 9999'],
        ['prefix-text', '+57 '],
        ['include-affixes', true],
        ['name', 'phone'],
      ],
    ],
    form: true,
    readout: state,
    check: { type: '3000000000', expect: 'value=300 000 0000' },
  },
);
