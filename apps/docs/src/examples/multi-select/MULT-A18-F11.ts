import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A18-F11',
  'IME composition-safe filtering',
  'With filter-during-composition off the list waits for compositionend.',
  [],
  {
    setup: (f) => {
      f.filterDuringComposition = false;
      f.options = ['東京', '大阪', '京都', '名古屋'];
    },
    actions: [
      [
        'Toggle',
        (f) => {
          f.filterDuringComposition = !f.filterDuringComposition;
          return { filterDuringComposition: f.filterDuringComposition };
        },
      ],
    ],
  },
);
