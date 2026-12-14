import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F20',
  'Open/close animation with reduced-motion support',
  'panelAnimation fades the panel in and is disabled when the user prefers reduced motion.',
  [],
  {
    setup: (f) => {
      f.panelAnimation = true;
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
          return { open: keyState(f).open };
        },
      ],
    ],
  },
);
