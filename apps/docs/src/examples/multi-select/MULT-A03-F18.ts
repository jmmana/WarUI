import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F18',
  "Customisable and localised '+N more' summary",
  'overflow-text changes the text of the overflow button.',
  [
    ['max-tag-count', '2'],
    ['overflow-text', '{n} más'],
  ],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada', 'Colombia', 'Germany'];
    },
  },
);
