import {
  choice,
  liveSwitch,
  switchExample,
  switchSource,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F12',
    title: 'Confirm before changing',
    description: 'Asks for confirmation before turning a switch off.',
    expectedBehavior:
      'Turning it off shows an inline prompt; Cancel or Escape keeps it on, Confirm applies the change.',
    controls: [choice('ask', 'Ask before', 'off', ['off', 'on', 'any'])],
    render(target, values) {
      liveSwitch(
        target,
        'Two-factor authentication',
        [
          ['confirm-change', String(values.ask)],
          ['confirm-message', 'Turn off two-factor?'],
        ],
        (el) => (el.checked = true),
      );
    },
  },
  (frame) =>
    switchSource(frame, 'Two-factor authentication', [
      ['confirm-change', 'off'],
      ['confirm-message', 'Turn off two-factor?'],
    ]),
);
