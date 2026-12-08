import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A02-F08',
  'Paste handling',
  'Pasted text is parsed or cleaned before commit.',
  [
    ['label', 'Paste "$ 1,234.50"'],
    ['paste-mode', 'digits'],
  ],
);
