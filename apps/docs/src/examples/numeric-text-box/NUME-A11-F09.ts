import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A11-F09',
  'Resize and container responsiveness',
  'Extras hide when the field gets narrow.',
  [
    ['label', 'Narrow container'],
    ['resize-mode', 'fluid'],
    ['min-size', '260'],
    ['show-spinners', true],
    ['start-adornment', '$'],
    ['value', '5'],
  ],
);
