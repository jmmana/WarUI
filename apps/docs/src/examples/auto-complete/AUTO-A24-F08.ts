import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import {
  autoCompleteCreateStyle,
  autoCompleteStyleHashes,
} from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A24-F08',
  'CSP nonce and hash support for injected styles',
  'Style elements carry the configured nonce; external-css mode creates none.',
  [],
  {
    actions: [
      [
        'With nonce',
        () =>
          autoCompleteCreateStyle('a{}', { cspNonce: 'abc' })?.getAttribute(
            'nonce',
          ),
      ],
      [
        'External CSS',
        () =>
          autoCompleteCreateStyle('a{}', {
            styleInjection: 'none-external-css',
          }),
      ],
      ['Style hashes', () => autoCompleteStyleHashes(['a{}'])],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
