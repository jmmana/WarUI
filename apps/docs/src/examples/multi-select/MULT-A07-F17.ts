import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msBulk } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A07-F17',
  'Confirmation for destructive bulk changes',
  'Clearing many values asks for confirmation first; declining keeps the selection.',
  [],
  {
    actions: [
      ['Select 3', (f) => msBulk(f, 'select', ['Austria', 'Brazil', 'Canada'])],
      [
        'Clear (declined)',
        (f) =>
          msBulk(f, 'deselect', [...f.selectedValues], {
            confirm: () => false,
          }),
      ],
      [
        'Clear (confirmed)',
        (f) =>
          msBulk(f, 'deselect', [...f.selectedValues], {
            confirm: ({ count }) => count > 0,
          }),
      ],
    ],
  },
);
