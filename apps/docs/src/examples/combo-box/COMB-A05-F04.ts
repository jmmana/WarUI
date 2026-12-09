import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F04',
  'Keyboard navigation between chips',
  'From the start of the input press Left to walk the chips; Delete removes one, Escape returns.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
  },
);
