import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A04-F10',
  'Dirty, touched and pristine states',
  'dirty and touched attributes track edits and blur.',
  {
    fields: [
      [
        ['label', 'Amount'],
        ['value', '1'],
      ],
    ],
    readout: (f) =>
      `dirty: ${f[0]!.hasAttribute('dirty')}, touched: ${f[0]!.hasAttribute('touched')}`,
  },
);
