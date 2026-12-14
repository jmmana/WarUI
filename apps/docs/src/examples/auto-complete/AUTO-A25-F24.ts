import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteExpectSequence,
  autoCompleteRecordEvents,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F24',
  'Event sequence recorder',
  'Record events and assert their order.',
  [],
  {
    actions: [
      [
        'Record open',
        (f) => {
          const rec = autoCompleteRecordEvents(f, ['open']);
          f.show();
          rec.stop();
          autoCompleteExpectSequence(rec.events, ['open']);
          return rec.events;
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
