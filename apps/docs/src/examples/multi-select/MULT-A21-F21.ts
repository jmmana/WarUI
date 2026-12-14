import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F21',
  'TypeScript generic typing and definition parity',
  'Every public member is typed in the generated declarations of each adapter.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [['Surface', (f) => ({ methods: f.api.methods.length })]],
  },
);
