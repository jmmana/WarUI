import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A26-F15',
  'Devtools debug overlay: internal state',
  'getDebugSnapshot returns configuration, state and warnings; the query is redacted by default.',
  [
    ['debugEvents', true],
    ['debugOverlay', true],
  ],
  {
    actions: [['Snapshot', (f) => f.getDebugSnapshot()]],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
