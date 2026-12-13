import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F17',
  'Serializable state snapshot',
  'getState returns schemaVersion, value, query, open and scroll, narrowed by include or exclude.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
      f.value = ['Fruit 3'];
    },
    actions: [
      ['All', (f) => f.getState()],
      ['Value only', (f) => f.getState({ include: ['value'] })],
    ],
  },
);
