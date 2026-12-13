import {
  warMultiSelectExample,
  pointerOption,
  press,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F17',
  'Outside-click detection across shadow DOM',
  'Presses are classified with the composed event path, so a field inside another shadow root keeps its own presses inside.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo'];
      f.show();
    },
    actions: [
      ['Press an option', (f) => pointerOption(f, 'Alpha', 'pointerdown')],
      ['Press outside', (f) => press(f, 'body')],
    ],
  },
);
