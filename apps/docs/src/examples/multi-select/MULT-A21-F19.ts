import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F19',
  'Angular SSR and hydration',
  'The field renders its value markup before hydration and sets hydrated afterwards.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
      f.value = ['Apple'];
    },
    actions: [['hydrated', (f) => ({ hydrated: f.hydrated })]],
  },
);
