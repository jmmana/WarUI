import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F25',
  'Mobile overlay stacking inside dialogs, drawers and iframes',
  'The panel is positioned by position-strategy so it stacks inside any container.',
  [['position-strategy', 'fixed']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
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
