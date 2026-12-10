import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F14',
  'Tag shape and density',
  'tag-shape pill rounds the chips fully.',
  [['tag-shape', 'pill']],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada'];
    },
  },
);
