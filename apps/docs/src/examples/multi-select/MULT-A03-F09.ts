import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F09',
  'Overflow mode: collapse when unfocused',
  'With tag-overflow collapse the field shows one chip and +n more until it gets focus.',
  [['tag-overflow', 'collapse']],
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
