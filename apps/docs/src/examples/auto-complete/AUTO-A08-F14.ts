import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F14',
  'Bulk paste preview and confirm',
  'Pastes above pastePreviewThreshold list the parsed entries with status before committing.',
  [
    ['multiple', true],
    ['freeSolo', true],
    ['pastePreviewThreshold', 3],
  ],
  {
    setup: (f) => {
      f.options = [];
      f.setValues(['alpha']);
    },
  },
);
