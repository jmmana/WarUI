import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { playgroundPanel } from '../../lib/combo-pages.js';

export default warComboBoxExample(
  'COMB-A14-F16',
  'Playground with Share URL',
  'Dataset presets, live config and a share link that restores the setup.',
  [['label', 'Country']],
  { panel: (doc, box) => playgroundPanel(doc, box) },
);
