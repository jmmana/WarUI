import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteDiagnose } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A26-F11',
  'Conflicting option combination warnings',
  'Conflicts such as options plus data source, or freeSolo with autoSelect.',
  [],
  {
    actions: [
      [
        'Conflicting options',
        () =>
          autoCompleteDiagnose({
            label: 'Country',
            options: ['a'],
            dataSource: () => [],
            freeSolo: true,
            autoSelect: true,
          }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
