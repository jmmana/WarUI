import {
  warMultiSelectExample,
  pointerOption,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F09',
  'Tap versus scroll discrimination on touch',
  'A touch that moves farther than touch-slop before release does not select the option it started on.',
  [['touch-slop', '10']],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
      f.show();
    },
    actions: [
      [
        'Touch scroll (moves 60px)',
        (f) =>
          pointerOption(f, 'Alpha', 'pointerdown', {
            pointerType: 'touch',
            clientY: 10,
          }).then(() => pointerOption(f, 'Alpha', 'click', { clientY: 70 })),
      ],
      [
        'Touch tap (moves 2px)',
        (f) =>
          pointerOption(f, 'Bravo', 'pointerdown', {
            pointerType: 'touch',
            clientY: 10,
          }).then(() => pointerOption(f, 'Bravo', 'click', { clientY: 12 })),
      ],
    ],
  },
);
