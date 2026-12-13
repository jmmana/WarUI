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
  'AUTO-A25-F05',
  'Component test driver',
  'autoCompleteDriver wraps the element with type, open, selectOption and clear.',
  [],
  {
    actions: [
      [
        'Drive it',
        async (f) => {
          const d = autoCompleteDriver(f as never);
          await d.type('ger');
          await d.waitForOptions();
          await d.selectOption('Germany');
          return d.getValue();
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
