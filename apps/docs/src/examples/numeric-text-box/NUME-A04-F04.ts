import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A04-F04',
  'Error and hint messages',
  'A hint guides and an error replaces it.',
  [
    ['label', 'Amount'],
    ['hint', 'Enter the amount in euros.'],
    ['error', 'Amount rejected.'],
  ],
);
