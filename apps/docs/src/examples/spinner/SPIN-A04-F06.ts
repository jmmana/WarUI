import {
  action,
  card,
  check,
  eventLog,
  liveSpinner,
  num,
  spinnerExample,
  spinnerSource,
  wait,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F06',
    title: 'Retry on failure',
    description:
      'Offers a labelled retry button after an error and raises a cancelable `war-retry` event so the host runs the work again. Attempts are counted and limited by `maxRetries`.',
    expectedBehavior:
      'Retry runs the task again and the count increases until the task succeeds or the limit is reached.',
    controls: [
      check('retryable', 'Retryable', true),
      num('failures', 'Failures before success', 2, 0, 10),
    ],
    render(target, { retryable, failures }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Uploading'],
        ['active', 'false'],
        ['outcome-duration', '2500'],
        ['max-retries', '3'],
        ...(retryable ? ([['retryable', true]] as const) : []),
      ]);
      const log = eventLog(doc);
      let runs = 0;
      const run = async (): Promise<void> => {
        runs += 1;
        const current = runs;
        await spinner.show();
        await wait(700);
        if (current <= Number(failures)) {
          log.add(`run ${current} failed`);
          await spinner.showOutcome('error', 'Upload failed');
        } else {
          log.add(`run ${current} succeeded`);
          await spinner.showOutcome('success', 'Uploaded');
        }
      };
      spinner.addEventListener('war-retry', (event) => {
        log.add(`retry attempt ${(event as CustomEvent<{ attempt: number }>).detail.attempt}`);
        void run();
      });
      target.append(
        card(
          doc,
          spinner,
          action(doc, 'Start upload', () => {
            runs = 0;
            void run();
          }),
          log.element,
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Uploading'],
      ['retryable', true],
      ['max-retries', '3'],
    ]),
);
