import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msOrderTags } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F09',
  'Locale-aware tag ordering',
  'Chips can be shown in the collation order of the locale without changing the value order.',
  [['locale', 'es']],
  {
    actions: [
      [
        'Select three',
        (f) => {
          f.select('Mexico');
          f.select('Austria');
          f.select('Canada');
          return f.selectedValues;
        },
      ],
      [
        'Order es',
        (f) =>
          msOrderTags(f.selectedValues as string[], (x) => x, 'alphabetical', {
            locale: 'es',
          }),
      ],
    ],
  },
);
