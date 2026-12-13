import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F18',
  'Framework adapter compatibility matrix',
  'Every adapter wraps the same element, so one conformance run covers the shared behaviour.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
    },
    actions: [['Conformance', (f) => ({ checks: f.conformance() })]],
  },
);
