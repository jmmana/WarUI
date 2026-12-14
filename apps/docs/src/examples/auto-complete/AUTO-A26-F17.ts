import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteExplainMatches } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F17',
  'Debug overlay: match and ranking explanation',
  'Why each option matched and how it ranks.',
  [],
  {
    actions: [
      [
        'Explain "ban"',
        () =>
          autoCompleteExplainMatches(
            ['Banana', 'Blue Ban', 'xban', 'ban'],
            'ban',
          ),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
