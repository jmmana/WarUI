import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F21',
  'Reduced motion and panel animation settings',
  'animation none or a short duration changes how the panel enters.',
  [['animation', 'none']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Full 300ms',
        (f) => {
          f.animation = 'full';
          f.animationDuration = 300;
        },
      ],
      [
        'None',
        (f) => {
          f.animation = 'none';
        },
      ],
    ],
  },
);
