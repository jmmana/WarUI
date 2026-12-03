import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F07',
    title: 'Animated feedback',
    description:
      'A pulse or checkmark-draw animation plays on success; it is instant under reduced motion and its length is a CSS token.',
    expectedBehavior:
      'Click: the check pulses or draws itself. With prefers-reduced-motion nothing animates.',
    controls: [
      choice('animation', 'Animation', 'pulse', ['pulse', 'draw', 'none']),
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy code', [
        ['value', 'WARUI-2026-LAUNCH'],
        ['animation', String(state.animation)],
        ['success-duration', '3000'],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy code', [
      ['value', 'WARUI-2026-LAUNCH'],
      ['animation', 'pulse'],
    ]),
);
