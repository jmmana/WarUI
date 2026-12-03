import {
  choice,
  liveSwitch,
  switchExample,
  switchSource,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F07',
    title: 'Read-only and disabled',
    description:
      'Read-only stays focusable and shows its state; disabled does not.',
    expectedBehavior:
      'Read-only ignores clicks but can be focused; disabled cannot be focused; the reason is shown.',
    controls: [
      choice('mode', 'Mode', 'readonly', ['normal', 'readonly', 'disabled']),
    ],
    render(target, values) {
      const mode = String(values.mode);
      liveSwitch(
        target,
        'Managed setting',
        mode === 'normal'
          ? []
          : [
              [mode, true],
              ['reason', 'Locked by your administrator'],
              ['show-reason', true],
            ],
        (el) => (el.checked = true),
      );
    },
  },
  (frame) =>
    switchSource(frame, 'Managed setting', [
      ['readonly', true],
      ['reason', 'Locked by your administrator'],
      ['show-reason', true],
    ]),
);
