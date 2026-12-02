import {
  action,
  card,
  check,
  liveSpinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F09',
    title: 'Pause and resume animation',
    description:
      'Pauses the motion while the spinner stays visible, and resumes from the same point. The paused state is part of the label text.',
    expectedBehavior:
      'The animation freezes in place and continues from the same position; the label reads "(paused)".',
    controls: [check('paused', 'Paused', false)],
    render(target, { paused }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Waiting for confirmation'],
        ...(paused ? ([['paused', true]] as const) : []),
      ]);
      target.append(
        card(
          doc,
          spinner,
          action(doc, 'pause()', () => spinner.pause()),
          action(doc, 'resume()', () => spinner.resume()),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Waiting for confirmation'],
      ['paused', true],
    ]),
);
