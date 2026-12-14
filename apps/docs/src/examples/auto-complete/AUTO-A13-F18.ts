import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F18',
  'Efficient multi-select state at scale',
  'selectAllMatching selects every match without rendering chips for all of them.',
  [
    ['multiple', true],
    ['maxVisibleTags', 3],
  ],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 20000 },
        (_, i) => 'Item ' + String(i + 1),
      );
    },
  },
);
