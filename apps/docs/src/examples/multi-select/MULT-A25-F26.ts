import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F26',
  'Consumer conformance kit for custom renderers',
  'conformance checks the shadow root, parts, chips and accessibility structure.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
      f.value = ['Apple'];
    },
    actions: [['Run conformance', (f) => ({ checks: f.conformance() })]],
  },
);
