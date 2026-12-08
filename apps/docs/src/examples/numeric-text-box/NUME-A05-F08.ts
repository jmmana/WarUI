import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A05-F08',
  'Unit and currency conversion services',
  'The converted amount follows the rates table.',
  [
    ['label', 'Amount in USD'],
    ['format', 'currency'],
    ['currency', 'USD'],
    ['convert-to', 'EUR'],
    ['rates', '{"USD":1,"EUR":0.92}'],
    ['value', '100'],
  ],
);
