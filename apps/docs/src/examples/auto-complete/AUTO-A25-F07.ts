import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteAssertContract,
  autoCompleteCaptureAnnouncements,
  autoCompleteCreateAsyncMockSource,
  autoCompleteCreateMockSource,
  autoCompleteDriver,
  autoCompleteGenerateOptions,
  autoCompleteRecordEvents,
  autoCompleteRecordSource,
  autoCompleteRunSourceContract,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F07',
  'Keyboard interaction driver',
  'arrowDown, enter, escape and getActiveOption drive the keyboard path.',
  [],
  {
    actions: [
      [
        'Arrow down twice',
        async (f) => {
          const d = autoCompleteDriver(f as never);
          await d.arrowDown();
          await d.arrowDown();
          return d.getActiveOption();
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
