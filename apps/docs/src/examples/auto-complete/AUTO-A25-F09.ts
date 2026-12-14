import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteMockSourceFor } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F09',
  'Static mock data source helper',
  'contains, startsWith, case sensitivity and searched fields over a static list.',
  [],
  {
    actions: [
      [
        'Search country field',
        () =>
          autoCompleteMockSourceFor(
            [
              { name: 'Berlin', country: 'Germany' },
              { name: 'Lima', country: 'Peru' },
            ],
            { fields: ['country'] },
          )({ query: 'peru' }),
      ],
      [
        'startsWith, case sensitive',
        () =>
          autoCompleteMockSourceFor([{ name: 'Berlin' }], {
            matchMode: 'startsWith',
            caseSensitive: true,
          })({ query: 'ber' }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
