import {
  action,
  card,
  choice,
  liveSpinner,
  num,
  spinnerExample,
  spinnerSource,
  wait,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F02',
    title: 'Promise-bound loading',
    description:
      'Tracks a promise with `trackPromise()` and shows the spinner until it settles, on success and on failure. The result is available as `settled`.',
    expectedBehavior:
      'The spinner starts and ends with the task in both outcomes, and the result message is announced once.',
    controls: [
      choice('outcome', 'Outcome', 'success', ['success', 'failure']),
      num('duration', 'Duration (ms)', 1200, 0, 10000),
    ],
    render(target, { outcome, duration }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Saving'],
        ['active', 'false'],
        ['track-outcome', true],
        ['success-message', 'Saved'],
        ['error-message', 'Save failed'],
      ]);
      const result = doc.createElement('span');
      spinner.addEventListener('war-settle', () => {
        result.textContent = `settled: ${spinner.settled?.status ?? ''}`;
      });
      const run = (): void => {
        const task = wait(Number(duration)).then(() => {
          if (outcome === 'failure') throw new Error('Save failed');
        });
        spinner.trackPromise(task).catch(() => undefined);
      };
      target.append(card(doc, spinner, action(doc, 'Save', run), result));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Saving'],
      ['track-outcome', true],
    ]),
);
