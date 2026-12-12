import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { galleryPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A14-F12',
  'State Gallery',
  'Every visual state in its own tile, rendered with test mode.',
  [['label', 'Country']],
  { panel: (doc, box) => galleryPanel(doc) },
);
