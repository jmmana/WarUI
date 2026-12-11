import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F07',
  'Wrap-around navigation option',
  'With wrap-navigation, Down on the last option goes to the first and Up on the first goes to the last.',
  [['wrap-navigation', '']],
  {
    setup: (f) => {
      f.options = ['Low', 'Medium', 'High', 'Urgent'];
      f.show();
    },
    actions: [
      ['Last', (f) => pressKey(f, 'End')],
      ['Down (wraps)', (f) => pressKey(f, 'ArrowDown')],
      ['Up (wraps)', (f) => pressKey(f, 'ArrowUp')],
    ],
  },
);
