import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F02',
  'Touch-friendly sizing and density',
  'touch-targets enlarges hit areas and density packs rows.',
  [['touch-targets', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Compact',
        (f) => {
          f.density = 'compact';
        },
      ],
      [
        'Comfortable',
        (f) => {
          f.density = 'comfortable';
        },
      ],
    ],
  },
);
