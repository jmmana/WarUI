import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A02-F15',
  'Inline autocomplete (type-ahead completion)',
  'Type "ger": the rest of Germany is completed inline and selected, so typing on replaces it.',
  [
    ['inline-complete', true],
    ['filter-mode', 'startsWith'],
    ['auto-highlight', true],
  ],
);
