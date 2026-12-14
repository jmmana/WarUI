import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F03',
  'Configurable open triggers (click, focus, typing)',
  'openOn picks which interactions open the panel.',
  [],
  {
    setup: (f) => {
      f.openOn = ['focus', 'type'];
    },
    actions: [['Open state', (f) => ({ open: keyState(f).open })]],
  },
);
