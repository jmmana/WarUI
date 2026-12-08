import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A04-F01',
  'Built-in constraint validation',
  'Required and range checks flag the field.',
  [
    ['label', 'Quantity'],
    ['required', true],
    ['min', '1'],
    ['max', '10'],
    ['clamp', 'false'],
    ['value', '20'],
  ],
);
