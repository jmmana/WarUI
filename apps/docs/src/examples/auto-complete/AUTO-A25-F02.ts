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
  'AUTO-A25-F02',
  'Derived part test IDs',
  'Parts get ids derived from the root id: -input, -listbox, -status.',
  [['test-id', 'country-field']],
  {
    actions: [
      [
        'Find parts',
        (f) =>
          [...(f.shadowRoot?.querySelectorAll('[data-testid]') ?? [])].map(
            (n) => n.getAttribute('data-testid'),
          ),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
