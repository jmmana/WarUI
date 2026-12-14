import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F26',
  'Locale-aware remote data sources',
  'With locale set the data source receives locale and normalizedQuery next to the query.',
  [
    ['debounce', 0],
    ['locale', 'tr'],
  ],
  {
    setup: (f) => {
      f.dataSource = (ctx) => {
        const seen = ctx as unknown as {
          locale?: string;
          normalizedQuery?: string;
        };
        return {
          items: ['Istanbul', 'Izmir'].filter((c) =>
            c.toLocaleLowerCase('tr').includes(seen.normalizedQuery ?? ''),
          ),
          total: 2,
          nextCursor: null,
        };
      };
    },
  },
);
