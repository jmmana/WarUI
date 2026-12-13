import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { playgroundPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A14-F04',
  'Config Source Export',
  'Config to source for each adapter, full or lean, with copy and project download.',
  [['label', 'Country']],
  { panel: (doc, box) => playgroundPanel(doc, box, true) },
);
