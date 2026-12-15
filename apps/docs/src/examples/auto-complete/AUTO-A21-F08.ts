import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F08',
  'Event ordering contract and live event inspector',
  'debug records every event with a sequence number and time; getEventLog reads them.',
  [['debugEvents', true]],
  {
    actions: [['Event log', async (f) => await f.getEventLog()]],
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
  },
);
