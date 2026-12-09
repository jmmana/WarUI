import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F12',
  'Max Height and Available-Space Fitting',
  'The list is limited to popup-max-height and to the room left in the window.',
  [['popup-max-height', '160']],
  { options: Array.from({ length: 60 }, (_, i) => `Option ${i + 1}`) },
);
