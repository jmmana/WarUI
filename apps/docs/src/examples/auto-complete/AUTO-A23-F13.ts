import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F13',
  'Dependent Lookup Filtered by Another Column',
  'City suggestions depend on the Country of the same row.',
  [],
  {
    actions: [
      [
        'Switch row to FR',
        (f) => {
          f.options = ['Paris', 'Lyon'];
          return f.options;
        },
      ],
    ],
    setup: (f) => {
      const row = { country: 'JP' };
      const cities: Record<string, string[]> = {
        JP: ['Tokyo', 'Osaka'],
        FR: ['Paris', 'Lyon'],
      };
      f.options = cities[row.country] ?? [];
    },
  },
);
