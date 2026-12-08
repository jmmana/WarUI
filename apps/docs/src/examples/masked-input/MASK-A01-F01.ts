import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A01-F01',
  'Basic placeholder masks',
  'Digits fill the pattern and the dashes appear on their own; masked and raw values are both read back.',
  {
    fields: [[['mask', '999-999-9999']]],
    controls: [
      {
        name: 'mask',
        label: 'Mask',
        type: 'select',
        default: '999-999-9999',
        options: ['999-999-9999', 'aa-999', '**** ****'].map((v) => ({
          value: v,
          label: v,
        })),
      },
    ],
    props: (v) => ({ mask: String(v['mask']) }),
    readout: state,
    check: {
      type: '5551234567',
      expect: 'value=555-123-4567 raw=5551234567 complete',
    },
  },
);
