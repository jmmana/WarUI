import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A04-F03',
  'Warnings and soft limits',
  'Values past a soft limit warn without blocking.',
  [
    ['label', 'Dose'],
    ['warn-above', '50'],
    ['value', '80'],
  ],
);
