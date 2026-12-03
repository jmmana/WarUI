import {
  liveSwitch,
  switchExample,
  switchSource,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F01',
    title: 'Checked state and change event',
    description:
      'Holds on or off and reports each change with the new state and its cause.',
    expectedBehavior:
      'Clicking flips the state; the status line shows the cause (pointer or keyboard) and the new state.',
    controls: [],
    render(target) {
      liveSwitch(target, 'Notifications', []);
    },
  },
  (frame) => switchSource(frame, 'Notifications', []),
);
