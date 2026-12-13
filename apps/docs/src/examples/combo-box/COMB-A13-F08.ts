import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { parityPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A13-F08',
  'Cross-Binding Parity Playground',
  'The same scripted interaction through every binding style, with side-by-side event logs and a diff.',
  [['label', 'Country']],
  { panel: (doc, box) => parityPanel(doc) },
);
