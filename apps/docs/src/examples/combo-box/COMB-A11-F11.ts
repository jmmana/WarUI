import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A11-F11',
  'Highlight Matches Without Re-scanning',
  'The match ranges found by filtering are reused to highlight.',
  [['highlight', true]],
  {
    options: Array.from({ length: 2000 }, (_, i) => `Row ${i + 1}`),
    setup: (box) => {
      box.maxResults = 50;
    },
  },
);
