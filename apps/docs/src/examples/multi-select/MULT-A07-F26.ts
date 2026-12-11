import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F26',
  'Programmatic bulk API and selection persistence',
  'exportSelection and restoreSelection save and reload a selection.',
  [],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil'];
    },
    actions: [
      [
        'Round trip',
        (f) => {
          const text = f.exportSelection({ query: 'a' });
          f.clear();
          return { descriptor: f.restoreSelection(text), value: f.value };
        },
      ],
    ],
  },
);
