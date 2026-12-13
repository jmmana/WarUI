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
  'AUTO-A25-F01',
  'Stable root test ID',
  'test-id sets a fixed data-testid on the root.',
  [['test-id', 'country-field']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
