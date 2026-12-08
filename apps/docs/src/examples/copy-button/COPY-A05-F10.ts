import {
  choice,
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F10',
    title: 'Reduced motion',
    description:
      'Honours prefers-reduced-motion automatically and provides a motion="auto|reduce|full" override so state changes remain clear without animation.',
    expectedBehavior:
      'Switch motion preference and click Copy: with reduce, animations stop while the check icon and status remain clear.',
    controls: [
      choice('preference', 'Motion', 'reduce', ['auto', 'reduce', 'full']),
    ],
    render(target, state) {
      const button = plainButton(target, 'Copy with animation', [
        ['value', 'motion-demo'],
        ['animation', 'pulse'],
        ['motion', String(state.preference)],
      ]);
      const status = stage(
        target,
        'output',
        `Motion preference: ${String(state.preference)}`,
        'display:block;margin-top:0.5rem',
      );
      button.addEventListener('war-copy-success', () => {
        status.textContent = `Copied with motion="${String(state.preference)}"`;
      });
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy with animation', [
      ['value', 'motion-demo'],
      ['animation', 'pulse'],
      ['motion', 'reduce'],
    ]),
);
