import {
  actionButton,
  liveSwitch,
  switchExample,
  switchSource,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F09',
    title: 'Programmatic control',
    description:
      'Toggle, set and focus the switch from code; events are marked programmatic.',
    expectedBehavior:
      'Each button changes the switch; the status line shows cause "programmatic".',
    controls: [],
    render(target) {
      const el = liveSwitch(target, 'Notifications', []);
      actionButton(target, 'toggle()', () => (el.toggle as () => void)());
      actionButton(target, 'setChecked(true)', () =>
        (el.setChecked as (v: boolean) => void)(true),
      );
      actionButton(target, 'focus()', () => (el.focus as () => void)());
    },
  },
  (frame) => switchSource(frame, 'Notifications', []),
);
