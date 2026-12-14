import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F24',
  'Forced colors and high contrast support',
  'In forced-colors mode active options are outlined and selected ones underlined.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
