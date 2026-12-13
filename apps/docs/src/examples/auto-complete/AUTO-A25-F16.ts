import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteCaptureAnnouncements,
  autoCompleteDriver,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F16',
  'Live-region announcement capture',
  'The texts pushed to the polite live region are captured in order.',
  [],
  {
    actions: [
      [
        'Capture while typing',
        async (f) => {
          const cap = autoCompleteCaptureAnnouncements(f.shadowRoot!);
          const d = autoCompleteDriver(f as never);
          await d.type('a');
          await d.waitForOptions();
          cap.stop();
          return cap.texts;
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
