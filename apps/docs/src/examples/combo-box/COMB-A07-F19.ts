import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F19',
  'Virtualized Option Lists with Position Metadata',
  'Only visible rows are rendered, and each carries aria-setsize and aria-posinset. Open the list and scroll 5,000 options.',
  [['virtual-scroll', true]],
  { options: Array.from({ length: 5000 }, (_, i) => `Option ${i + 1}`) },
);
