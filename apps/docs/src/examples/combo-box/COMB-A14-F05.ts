import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { apiPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A14-F05',
  'API Table with Try It',
  'Filterable API reference with a Try it button that applies the option to a live combo box.',
  [['label', 'Country']],
  { panel: (doc, box) => apiPanel(doc, box) },
);
