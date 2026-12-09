import {
  action,
  card,
  liveSpinner,
  num,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F05',
    title: 'Success and error outcomes',
    description:
      'Morphs the spinner into a check or a cross with an optional message, then hides after `outcomeDuration`. Errors are announced assertively; the outcome can be dismissed early.',
    expectedBehavior:
      'The spinner changes into the matching mark, keeps its colour, and hides after the duration.',
    controls: [num('duration', 'Duration (ms)', 1500, 0, 10000)],
    render(target, { duration }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Saving'],
        ['outcome-duration', String(duration)],
      ]);
      target.append(
        card(
          doc,
          spinner,
          action(
            doc,
            'Succeed',
            () => void spinner.showOutcome('success', 'Saved'),
          ),
          action(
            doc,
            'Fail',
            () => void spinner.showOutcome('error', 'Save failed'),
          ),
          action(doc, 'Dismiss', () => void spinner.dismissOutcome()),
          action(doc, 'Show', () => void spinner.show()),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Saving'],
      ['outcome-duration', '1500'],
    ]),
);
