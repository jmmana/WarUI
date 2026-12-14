import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = Array.from({ length: 300 }, (_, i) => ({
  value: i,
  label: `Item ${i}`,
  g: `Group ${Math.floor(i / 100)}`,
}));

export default warMultiSelectExample(
  'MULT-A06-F24',
  'Virtualized Grouped and Tree Lists',
  'groupOffsets places each group from itemHeight and groupHeaderHeight and scrollToGroup jumps to one.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.options = rows;
      f.itemHeight = 32;
      f.groupHeaderHeight = 24;
      f.show();
    },
    actions: [
      [
        'Go to Group 2',
        (f) => ({
          moved: f.scrollToGroup('Group 2'),
          offsets: [...f.groupOffsets()],
        }),
      ],
    ],
  },
);
