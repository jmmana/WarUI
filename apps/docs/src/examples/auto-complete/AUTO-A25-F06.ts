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
  'AUTO-A25-F06',
  'Async wait helpers',
  'waitForOptions and waitForIdle resolve on component state, not on a timer.',
  [['debounce', '0']],
  {
    actions: [
      [
        'Type and wait',
        async (f) => {
          const d = autoCompleteDriver(f as never);
          await d.type('a');
          await d.waitForOptions();
          return d.getOptions().length;
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.dataSource = autoCompleteCreateAsyncMockSource(countries, {
        latencyMs: 300,
      }) as never;
    },
  },
);
