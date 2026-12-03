import {
  actionButton,
  liveSwitch,
  switchExample,
  switchSource,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F03',
    title: 'Default checked and reset',
    description:
      'Starts on by default and restores it on reset with one event.',
    expectedBehavior:
      'After changing the switch, Reset returns it to on and the status line shows cause "reset".',
    controls: [],
    render(target) {
      const el = liveSwitch(target, 'Auto-save', [['default-checked', true]]);
      actionButton(target, 'Reset', () => (el.reset as () => void)());
    },
  },
  (frame) => switchSource(frame, 'Auto-save', [['default-checked', true]]),
);
