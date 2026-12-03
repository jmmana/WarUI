import {
  choice,
  liveSwitch,
  switchExample,
  switchSource,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F05',
    title: 'Tri-state cycling',
    description:
      'Cycles through on, off and unset with a value for the third state.',
    expectedBehavior:
      'Each click moves to the next state of the cycle; the unset state is exposed as mixed.',
    controls: [
      choice('cycle', 'Cycle', 'off on unset', [
        'off on unset',
        'unset on off',
        'on unset',
      ]),
    ],
    render(target, values) {
      liveSwitch(target, 'Theme', [
        ['tri-state', true],
        ['cycle', String(values.cycle)],
        ['unset-value', 'system'],
        ['on-value', 'dark'],
        ['off-value', 'light'],
      ]);
    },
  },
  (frame) =>
    switchSource(frame, 'Theme', [
      ['tri-state', true],
      ['cycle', 'off on unset'],
      ['unset-value', 'system'],
    ]),
);
