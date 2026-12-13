import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F18',
  'React SSR and hydration safety',
  'hydrated is set only after the first client render.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'hydrated',
        (f) => ({ hydrated: f.hydrated, attr: f.hasAttribute('hydrated') }),
      ],
    ],
  },
);
