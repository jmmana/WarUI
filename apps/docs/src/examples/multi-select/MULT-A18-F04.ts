import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msInterpolate } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F04',
  'Interpolated message templates',
  'Messages hold {name} tokens that are replaced from parameters.',
  [['locale', 'es']],
  {
    actions: [
      [
        'Interpolate',
        (f) =>
          msInterpolate('{n} of {max} chosen', {
            n: f.selectedValues.length,
            max: 5,
          }),
      ],
    ],
  },
);
