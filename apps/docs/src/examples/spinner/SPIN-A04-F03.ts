import {
  action,
  card,
  eventLog,
  liveSpinner,
  num,
  spinnerExample,
  spinnerSource,
  wait,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F03',
    title: 'Slow-load escalation',
    description:
      'Changes the message after set time thresholds. Each step fires once per run and is announced politely; steps are set with `escalationSteps`.',
    expectedBehavior:
      'Messages change as time passes and each `war-escalate` event is logged.',
    controls: [
      num('first', 'First threshold (s)', 2, 0, 60),
      num('second', 'Second threshold (s)', 5, 0, 120),
      num('length', 'Task length (s)', 8, 1, 120),
    ],
    render(target, { first, second, length }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Building report'],
        ['active', 'false'],
        ['escalation', true],
      ]);
      spinner.escalationSteps = [
        { after: Number(first) * 1000, message: 'Still working, thank you for your patience' },
        { after: Number(second) * 1000, message: 'This is taking longer than expected' },
      ];
      const log = eventLog(doc);
      spinner.addEventListener('war-escalate', (event) => {
        const { index, elapsed } = (event as CustomEvent<{ index: number; elapsed: number }>).detail;
        log.add(`escalate #${index + 1} after ${elapsed} ms`);
      });
      const run = (): void =>
        void spinner.trackPromise(wait(Number(length) * 1000)).catch(() => undefined);
      target.append(card(doc, spinner, action(doc, 'Start task', run), log.element));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Building report'],
      ['escalation', true],
    ]),
);
