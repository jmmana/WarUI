import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A04-F04',
  'Error and hint messages',
  'A hint guides and an error replaces it.',
  {
    fields: [
      [
        ['label', 'With hint'],
        ['hint', 'Enter the amount in euros.'],
      ],
      [
        ['label', 'With error'],
        ['hint', 'Enter the amount in euros.'],
        ['error', 'Amount rejected.'],
      ],
    ],
  },
);
