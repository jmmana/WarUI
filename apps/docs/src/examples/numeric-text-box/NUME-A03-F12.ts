import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A03-F12',
  'Mobile keyboards',
  'The inputmode and enterkeyhint pick the mobile keyboard.',
  {
    fields: [
      [
        ['label', 'Amount'],
        ['inputmode', 'decimal'],
        ['enterkeyhint', 'done'],
      ],
    ],
    readout: (f) =>
      `native input: inputmode=${f[0]!.shadowRoot?.querySelector('input')?.getAttribute('inputmode')}, enterkeyhint=${f[0]!.shadowRoot?.querySelector('input')?.getAttribute('enterkeyhint')}`,
  },
);
