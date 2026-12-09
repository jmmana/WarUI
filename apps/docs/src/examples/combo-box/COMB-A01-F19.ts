import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F19',
  'Values not present in options (unresolved labels)',
  'A stored value that is missing from the options is kept and drawn dashed instead of being dropped.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.values = ['Canada', 'Yugoslavia'];
    },
  },
);
