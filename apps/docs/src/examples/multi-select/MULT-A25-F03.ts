import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msFuzz } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F03',
  'Headless State Machine Unit Testing',
  'The selection state is driven through the API with no DOM interaction.',
  [],
  {
    actions: [
      [
        'Drive',
        (f) => {
          f.select('Brazil');
          f.select('Brazil');
          f.deselect('Canada');
          return f.selectedValues;
        },
      ],
    ],
  },
);
