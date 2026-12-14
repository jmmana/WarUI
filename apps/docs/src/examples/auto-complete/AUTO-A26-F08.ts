import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteDecodeConfig,
  autoCompleteEncodeConfig,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F08',
  'Shareable configuration URLs',
  'A configuration round-trips through a URL fragment.',
  [],
  {
    actions: [
      [
        'Encode and decode',
        () => {
          const hash = autoCompleteEncodeConfig({
            minChars: 2,
            freeSolo: true,
          });
          return { hash, back: autoCompleteDecodeConfig(`#${hash}`) };
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
