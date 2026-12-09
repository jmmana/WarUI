import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A11-F06',
  'Keyboard Navigation Across Virtualized Ranges',
  'End, Home and PageDown move across a virtualized range and keep the active row visible.',
  [
    ['virtual-scroll', true],
    ['auto-highlight', true],
  ],
  { options: Array.from({ length: 10000 }, (_, i) => `Row ${i + 1}`) },
);
