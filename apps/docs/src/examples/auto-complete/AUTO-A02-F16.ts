import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F16',
  'Client vs server filtering mode',
  'filter-side client with an accent-insensitive startsWith predicate on 12 countries loaded once.',
  [['filter-side', 'client']],
  {
    options: countries,
    setup: (f) => {
      const fold = (s: string) =>
        s
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase();
      f.filterPredicate = (item, q) => fold(String(item)).startsWith(fold(q));
    },
  },
);
