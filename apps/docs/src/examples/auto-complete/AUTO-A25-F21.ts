import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteDriver,
  autoCompleteDriverPointer,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F21',
  'Pointer and touch interaction tests',
  'hoverOption and tapOutside drive pointer paths.',
  [],
  {
    actions: [
      [
        'Hover first option',
        async (f) => {
          const d = autoCompleteDriver(f as never);
          await d.type('a');
          await d.waitForOptions();
          autoCompleteDriverPointer(f as never).hoverOption(d.getOptions()[0]!);
          return d.getOptions();
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
