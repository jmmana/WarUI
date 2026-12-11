import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F20',
  'Reduced motion support',
  'prefers-reduced-motion removes animations and transitions; reduced-motion always or never overrides it per field.',
  [
    ['reduced-motion', 'always'],
    ['panel-animation', ''],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.show();
    },
    actions: [['Read reduced-motion', (f) => ({ mode: f.reducedMotion })]],
  },
);
