import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { apiPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A12-F19',
  'API Parity Map',
  'Every option, event, method and slot with its syntax per framework, filterable and searchable.',
  [['label', 'Country']],
  { panel: (doc, box) => apiPanel(doc, box, true) },
);
