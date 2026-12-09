import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A03-F02',
  'Commit on blur and Enter',
  'Typing is committed on blur or Enter.',
  {
    fields: [[['label', 'Quantity']]],
    readout: (f) => `committed value: ${f[0]!.value}`,
  },
);
