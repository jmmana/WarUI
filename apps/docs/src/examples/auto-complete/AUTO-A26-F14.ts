import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A26-F14',
  'Live ARIA and keyboard map inspector',
  'getKeyboardMap returns the key bindings and the ARIA state in use.',
  [['label', 'Letter']],
  {
    actions: [['Inspect', async (f) => await f.getKeyboardMap()]],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
