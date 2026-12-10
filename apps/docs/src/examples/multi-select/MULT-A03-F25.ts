import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msOrderTags } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A03-F25',
  'Tag ordering strategy',
  'Chips are ordered by selection, reverse, alphabetical or a custom comparer.',
  [],
  {
    actions: [
      [
        'Select',
        (f) => {
          f.select('Mexico');
          f.select('Austria');
          f.select('Japan');
          return f.selectedValues;
        },
      ],
      [
        'Alphabetical',
        (f) =>
          msOrderTags(f.selectedValues as string[], (x) => x, 'alphabetical'),
      ],
      [
        'Reverse',
        (f) => msOrderTags(f.selectedValues as string[], (x) => x, 'reverse'),
      ],
    ],
  },
);
