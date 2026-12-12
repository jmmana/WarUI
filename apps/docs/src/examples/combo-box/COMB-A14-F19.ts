import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { changelogPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A14-F19',
  'Changelog and Version Comparator',
  'Compare two versions and see the changes and the required semver bump.',
  [['label', 'Country']],
  { panel: (doc, box) => changelogPanel(doc) },
);
