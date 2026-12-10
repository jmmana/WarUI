import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msFuzz } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A25-F23',
  'Property-Based Fuzz Testing of the State Machine',
  'A seeded random action sequence checks that values never repeat.',
  [],
  {
    actions: [
      [
        'Fuzz seed 1',
        (f) => msFuzz(f, ['Austria', 'Brazil', 'Canada', 'Japan'], 1, 100),
      ],
      [
        'Fuzz seed 9',
        (f) => msFuzz(f, ['Austria', 'Brazil', 'Canada', 'Japan'], 9, 100),
      ],
    ],
  },
);
