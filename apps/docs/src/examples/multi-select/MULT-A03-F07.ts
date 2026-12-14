import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F07',
  'Overflow mode: wrap',
  'With tag-overflow wrap the chips flow onto several lines.',
  [['tag-overflow', 'wrap']],
  {
    setup: (f) => {
      f.value = [
        'Austria',
        'Brazil',
        'Canada',
        'Colombia',
        'Germany',
        'Japan',
        'Mexico',
        'Portugal',
      ];
    },
  },
);
