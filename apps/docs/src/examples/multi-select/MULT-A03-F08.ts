import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F08',
  'Overflow mode: horizontal scroll',
  'With tag-overflow scroll the chips stay on one line and the field scrolls sideways.',
  [['tag-overflow', 'scroll']],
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
