import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F18',
  'Chip Overflow Modes per Size',
  'Small chips with a max tag count of two.',
  [
    ['tag-size', 'sm'],
    ['max-tag-count', '2'],
  ],
  {
    setup: (f) => {
      f.value = ['Austria', 'Brazil', 'Canada', 'Colombia', 'Germany'];
    },
  },
);
