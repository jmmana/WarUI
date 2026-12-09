import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F13',
  'Tag variants: filled, outlined, soft',
  'tag-variant outlined draws chips with a border and no fill.',
  [['tag-variant', 'outlined']],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
