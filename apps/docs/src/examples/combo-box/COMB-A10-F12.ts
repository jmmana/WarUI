import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F12',
  'Custom check (selected) indicator',
  'Choose the marks of selected and unselected options.',
  [
    ['multiple', true],
    ['checkboxes', true],
    ['check-icons', '✅ ⬜'],
  ],
  {
    setup: (box) => {
      box.values = ['Japan'];
    },
  },
);
