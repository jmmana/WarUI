import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A03-F03',
  'Live update while typing',
  'The value updates while typing after a short delay.',
  {
    fields: [
      [
        ['label', 'Amount'],
        ['live-update', true],
        ['debounce', '250'],
      ],
    ],
    readout: (f) => `value while typing: ${f[0]!.value}`,
  },
);
