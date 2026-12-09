import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F04',
  'System Theme via prefers-color-scheme',
  'With the theme on auto the field follows the operating system colour scheme.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
