import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F01',
  'Right-to-left mirroring',
  'In right-to-left pages the label and adornments mirror while the masked characters keep their logical order.',
  {
    fields: [
      [
        ['label', 'رقم الهاتف'],
        ['preset', 'phone'],
        ['prefix-text', '+1'],
      ],
    ],
    wrapper: [
      ['dir', 'rtl'],
      ['lang', 'ar'],
    ],
    readout: ([f]) => `input dir=${f!.inputElement?.dir} value=${f!.value}`,
    check: { type: '5550', expect: 'input dir=ltr value=(555) 0' },
  },
);
