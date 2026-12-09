import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F06',
  "Interactive '+N more' popover",
  'Clicking the +n more button reveals every chip; Show less folds them again.',
  [['max-tag-count', '3']],
  {
    setup: (f) => {
      f.value = [
        'Austria',
        'Brazil',
        'Canada',
        'Colombia',
        'Germany',
        'Japan',
        'Mexico',
        'Portugal',
      ];
    },
  },
);
