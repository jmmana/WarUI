import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F04',
  'Virtualized grouped options with sticky headers',
  'Group headers stay pinned while their options scroll underneath.',
  [['sticky-group-headers', true]],
  {
    setup: (f) => {
      f.groupBy = 'group';
      f.options = Array.from({ length: 4000 }, (_, i) => ({
        value: i,
        label: `City ${i}`,
        group: `Country ${Math.floor(i / 20)}`,
      }));
    },
    actions: [
      [
        'Show',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
