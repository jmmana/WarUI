import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F17',
  'Cross-browser compatibility matrix',
  'selfCheck reports which runtime features this browser provides.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
    },
    actions: [['Self-check', (f) => ({ features: f.selfCheck() })]],
  },
);
