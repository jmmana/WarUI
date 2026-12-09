import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F15',
  'Checkbox Options for Multi-Select',
  'Every option of a multiple selection shows a check box.',
  [
    ['multiple', true],
    ['checkboxes', true],
  ],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
