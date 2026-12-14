import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F19',
  'SSR and hydration consistency tests',
  'hydrated flips after the first client render; the markup before it is the server output.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
      f.value = ['Apple'];
    },
    actions: [['hydrated', (f) => ({ hydrated: f.hydrated })]],
  },
);
