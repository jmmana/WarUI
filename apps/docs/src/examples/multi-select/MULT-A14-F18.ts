import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F18',
  'Focus visibility and target size compliance',
  'Input, options, tags and buttons show a two-pixel focus ring; touch-targets enlarges hit areas.',
  [['touch-targets', '']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.show();
    },
    actions: [['Down', (f) => pressKey(f, 'ArrowDown')]],
  },
);
