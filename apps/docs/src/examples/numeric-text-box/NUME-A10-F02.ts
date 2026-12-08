import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A10-F02',
  'React integration',
  'Use value and onChange from the React wrapper.',
  {
    fields: [
      [
        ['label', 'react binding'],
        ['value', '1'],
        ['show-spinners', true],
      ],
    ],
    readout: (f) => `bound value: ${f[0]!.value}`,
    sources: {
      react: `<WarNumericTextBox value={qty} onChange={(event) => setQty(event.currentTarget.value)} />`,
    },
  },
);
