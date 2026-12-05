import {
  check,
  choice,
  liveSpinner,
  num,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A03-F09',
    title: 'Fade and transition effects',
    description:
      'Fades or scales the overlay and spinner in and out with independent enter and leave durations. Effects can be disabled with `transition="none"` and are skipped under reduced motion; `aria-busy` never waits for transitions.',
    expectedBehavior:
      'Toggling loading fades or scales the overlay at the configured enter and leave speeds.',
    controls: [
      choice('transition', 'Transition', 'fade', ['fade', 'scale', 'none']),
      num('enterDuration', 'Enter (ms)', 300, 0, 2000),
      num('leaveDuration', 'Leave (ms)', 250, 0, 2000),
      check('loading', 'Loading', true),
    ],
    render(target, { transition, enterDuration, leaveDuration, loading }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['overlay', true],
        ['label', 'Syncing'],
        ['transition', String(transition)],
        ['enter-duration', String(enterDuration)],
        ['leave-duration', String(leaveDuration)],
        ...(loading === true ? ([['loading', true]] as const) : []),
      ]);
      target.append(
        panel(
          doc,
          paragraph(doc, 'Analytics'),
          paragraph(doc, 'Daily active sessions · 14,820'),
          spinner,
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['overlay', true],
      ['loading', true],
      ['transition', 'scale'],
      ['enter-duration', '300'],
      ['leave-duration', '250'],
    ]),
);
