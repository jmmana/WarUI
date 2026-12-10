import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F09',
  'Select on Tab',
  'With select-on-tab, Tab commits the highlighted option before focus moves on.',
  [
    ['select-on-tab', true],
    ['auto-highlight', true],
  ],
  {},
);
