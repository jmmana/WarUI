import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F15',
  'Sensitive-value filtering and private mode',
  'isSensitive stops e-mail like text from being recorded.',
  [
    ['open-on-focus', true],
    ['free-solo', true],
  ],
  {
    actions: [
      [
        'Record a@b.c',
        async (f) => {
          f.recordRecent('a@b.c');
          return await f.getRecent();
        },
      ],
      [
        'Record ok',
        async (f) => {
          f.recordRecent('ok');
          return await f.getRecent();
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.recentSearches = { isSensitive: (t) => t.includes('@') };
    },
  },
);
