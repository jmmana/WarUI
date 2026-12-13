import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F24',
  'Tree-shaking, bundle size and lazy core loading',
  'Optional features are separate modules, so an unused one adds no bytes.',
  [],
  {
    setup: (f) => {
f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
['Surface', (f) => ({ methods: f.api.methods.length })]
    ],
  },
);
