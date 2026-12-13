import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { migrationPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A14-F17',
  'Migration Profiles',
  'Map a legacy select config onto WarComboBox and see what has no equivalent.',
  [['label', 'Country']],
  { panel: (doc, box) => migrationPanel(doc, box) },
);
