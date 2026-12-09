import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F25',
  'Large Dataset Performance',
  '100,000 options stay responsive because only the visible window is rendered.',
  [['virtual-scroll', true]],
  { options: bigList },
);
