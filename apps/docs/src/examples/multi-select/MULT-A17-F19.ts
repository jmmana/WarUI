import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F19',
  'Unstyled mode',
  'unstyled drops the built-in look and leaves structure only.',
  [['unstyled', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Toggle',
        (f) => {
          f.unstyled = !f.unstyled;
          return { unstyled: f.unstyled };
        },
      ],
    ],
  },
);
