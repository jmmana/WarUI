import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A05-F02',
  'Controlled and uncontrolled modes',
  'A controlled field only shows the value its parent sets.',
  [
    ['label', 'Controlled (typing is ignored)'],
    ['controlled', true],
    ['value', '5'],
  ],
);
