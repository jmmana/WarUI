import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { capabilityTable } from '../../lib/combo-tools.js';

export default warComboBoxExample(
  'COMB-A13-F17',
  'Desktop Browser Support Matrix with Feature Detection',
  'The table shows which platform features this browser has and which strategy is active. Force a fallback and the popup switches strategy with the same keyboard behaviour.',
  [['strategy', 'top-layer']],
  { panel: (doc, box) => capabilityTable(doc, box) },
);
