import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { pageObjectPanel } from '../../lib/combo-tools.js';

export default warComboBoxExample(
  'COMB-A14-F08',
  'E2E Page Objects for Browser Automation',
  'WarComboBoxPage mirrors the harness and uses only stable selectors. Switch strategy or runner to see the selector manifest and the generated page-object code.',
  [['test-id', 'country']],
  { panel: (doc, box) => pageObjectPanel(doc, box) },
);
