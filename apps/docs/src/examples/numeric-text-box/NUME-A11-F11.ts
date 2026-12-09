import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A11-F11',
  'Deterministic output and fake time',
  'Fixed locale and clock make output reproducible.',
  [
    ['label', 'Reproducible'],
    ['fixed-locale', true],
    ['format', 'decimal'],
    ['value', '1234567.891'],
  ],
);
