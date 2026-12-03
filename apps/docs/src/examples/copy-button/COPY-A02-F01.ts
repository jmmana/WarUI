import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F01',
    title: 'Success state and icon swap',
    description:
      'The icon swaps to a check mark after a copy and the button returns to idle after success-duration milliseconds.',
    expectedBehavior:
      'Click: a check appears and disappears after the chosen delay. Rapid clicks restart the delay.',
    controls: [
      choice('duration', 'Success duration (ms)', '2000', [
        '500',
        '2000',
        '5000',
        '0',
      ]),
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy code', [
        ['value', 'WARUI-2026-LAUNCH'],
        ['success-duration', String(state.duration)],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy code', [
      ['value', 'WARUI-2026-LAUNCH'],
      ['success-duration', '2000'],
    ]),
);
