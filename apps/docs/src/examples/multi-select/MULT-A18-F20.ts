import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msFormatList } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F20',
  'Locale list formatting for selected values',
  'Selected labels join with the list pattern of the locale.',
  [['locale', 'es']],
  {
    actions: [
      [
        'Select',
        (f) => {
          f.select('Brazil');
          f.select('Canada');
          f.select('Japan');
          return 1;
        },
      ],
      ['es', (f) => msFormatList(f.selectedValues as string[], 'es')],
      ['en', (f) => msFormatList(f.selectedValues as string[], 'en')],
    ],
  },
);
