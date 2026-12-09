import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F20',
  'Change event reasons and details',
  'Every change event carries the value and the reason it happened (select, clear, custom).',
  [
    ['clearable', true],
    ['allow-custom', true],
  ],
);
