import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F13',
  'Layering: z-index and fixed positioning strategy',
  'positionStrategy fixed escapes clipped containers; stack order uses --war-ms-panel-z.',
  [],
  {
    setup: (f) => {
      f.positionStrategy = 'fixed';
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
