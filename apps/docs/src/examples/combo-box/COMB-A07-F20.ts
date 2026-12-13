import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { srMatrixPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A07-F20',
  'Screen Reader Verification Matrix',
  'Per-reader expectations for each interaction, all marked pending verification, with a Run interaction button that drives the live combo box.',
  [
    ['label', 'Country'],
    ['test-id', 'country'],
  ],
  { panel: (doc, box) => srMatrixPanel(doc, box) },
);
