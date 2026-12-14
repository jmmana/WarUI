import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A08-F22',
  'Backspace and token recall behaviour',
  'backspaceMode recall pulls the last token back into the input; undoTokenize restores a split paste.',
  [
    ['multiple', true],
    ['freeSolo', true],
    ['backspaceMode', 'recall'],
    ['undoTokenize', true],
  ],
  {
    setup: (f) => {
      f.options = [];
      f.setValues(['new', 'york']);
    },
  },
);
