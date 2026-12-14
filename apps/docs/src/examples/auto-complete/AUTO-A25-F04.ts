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
  'AUTO-A25-F04',
  'Deterministic test mode',
  'test-mode removes animations and sets debounce to 0.',
  [['test-mode', true]],
  {
    actions: [
      ['Check', (f) => ({ debounce: f.debounce, animation: f.animation })],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
