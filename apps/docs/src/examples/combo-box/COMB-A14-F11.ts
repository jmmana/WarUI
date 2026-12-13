import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { auditPanel } from '../../lib/combo-tools.js';

export default warComboBoxExample(
  'COMB-A14-F11',
  'Automated Accessibility Audit Panel',
  'The audit rules run against the live combo box in its current state; the same rules cover the CI states listed below.',
  [['label', 'Country']],
  { panel: (doc, box) => auditPanel(doc, box) },
);
