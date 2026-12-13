import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { codemodPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A14-F18',
  'Codemod Preview',
  'Dry-run a codemod, read the diff and report, and copy the CLI command.',
  [['label', 'Country']],
  { panel: (doc, box) => codemodPanel(doc) },
);
