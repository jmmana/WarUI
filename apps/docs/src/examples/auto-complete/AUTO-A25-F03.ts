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
  'AUTO-A25-F03',
  'Value-keyed option test IDs',
  'Option ids use the option value, so selectors survive filtering and sorting.',
  [['test-id', 'country-field']],
  {
    actions: [
      [
        'Option ids',
        (f) =>
          [...(f.shadowRoot?.querySelectorAll('[role=option]') ?? [])]
            .slice(0, 3)
            .map((n) => n.getAttribute('data-testid')),
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.show();
    },
  },
);
