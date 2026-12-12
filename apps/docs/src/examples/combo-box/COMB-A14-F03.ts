import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { playgroundPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A14-F03',
  'Live Example Framework',
  'A live combo box with config controls, reset, and a collapsed source panel.',
  [['label', 'Country']],
  { panel: (doc, box) => playgroundPanel(doc, box) },
);
