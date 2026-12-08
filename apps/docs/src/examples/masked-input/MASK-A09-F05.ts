import { maskedDemo, root } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A09-F05',
  'Bidirectional text',
  'Mixed-direction labels and affixes are isolated so they do not reorder.',
  {
    fields: [
      [
        ['label', 'مرجع AB-12 (جديد)'],
        ['mask', 'aa-99'],
        ['prefix-text', 'N°'],
        ['text-direction', 'ltr'],
      ],
    ],
    wrapper: [['dir', 'rtl']],
    readout: ([f]) =>
      `${root(f!).querySelector('[part~="prefix-text"]')?.tagName} ${f!.inputElement?.dir}`,
    check: { expect: 'BDI ltr' },
  },
);
