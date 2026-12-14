import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F09',
  'Malformed options collection normalization',
  'cleanOptions accepts null, a Set or an object map and reports what it repaired.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      ['null', (f) => ({ options: f.cleanOptions(null) })],
      ['Set', (f) => ({ options: f.cleanOptions(new Set(['a', null, 'b'])) })],
      ['Map object', (f) => ({ options: f.cleanOptions({ a: 'Alpha' }) })],
    ],
  },
);
