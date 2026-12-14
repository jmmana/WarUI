import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F22',
  'Fullscreen panel on mobile',
  'Below fullscreenBreakpoint the panel opens fullscreen.',
  [],
  {
    setup: (f) => {
      f.fullscreenBreakpoint = 100000;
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
