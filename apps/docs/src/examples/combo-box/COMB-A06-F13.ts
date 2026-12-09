import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F13',
  'Scroll Containment and Active Option Visibility',
  'Arrow through the long list: the active option stays visible and scrolling does not chain to the page.',
  [['auto-highlight', true]],
  { options: Array.from({ length: 60 }, (_, i) => `Option ${i + 1}`) },
);
