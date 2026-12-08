import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A11-F06',
  'Lazy loading of features',
  'The expression engine loads on first use.',
  [
    ['label', 'Expression (loads lazily)'],
    ['allow-expressions', true],
  ],
);
