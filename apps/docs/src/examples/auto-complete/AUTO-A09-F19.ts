import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F19',
  'Commit Events with Reason Codes',
  'The change event reports why the value changed; try picking, clearing and typing custom text.',
  [
    ['clearable', true],
    ['allow-custom', true],
  ],
);
