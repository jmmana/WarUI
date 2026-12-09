import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F17',
  'Large static datasets performance',
  '100,000 static options: only the visible rows are in the DOM; the log shows the rendered window.',
  [['virtual-scroll', true]],
  { options: bigList },
);
