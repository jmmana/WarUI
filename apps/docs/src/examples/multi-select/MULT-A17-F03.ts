import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F03',
  'Light and Dark Themes',
  'The theme switch above sets data-war-theme to light or dark on the example.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
