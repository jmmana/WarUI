import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F05',
  'Tag (Chip) Token Coverage',
  'Chips follow the theme: variant, colour, shape and the tag-max-width token.',
  [
    ['tag-variant', 'soft'],
    ['tag-color', 'primary'],
    ['tag-shape', 'pill'],
  ],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
