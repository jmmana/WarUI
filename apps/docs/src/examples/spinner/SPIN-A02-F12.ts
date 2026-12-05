import {
  card,
  choice,
  eventLog,
  liveSpinner,
  num,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const MESSAGE_SETS: Readonly<Record<string, string>> = {
  report: 'Gathering records|Calculating totals|Formatting charts|Almost ready',
  deploy: 'Building bundle|Uploading assets|Warming caches',
  single: 'Preparing your download',
};

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F12',
    title: 'Rotating tips and messages',
    description:
      'Cycles through a list of short reassuring messages beneath the spinner with smooth fade transitions, polite live-region announcements and a `war-spinner-message-change` event.',
    expectedBehavior:
      'Messages fade in turn at the configured interval and each change is logged.',
    controls: [
      num('interval', 'Interval (ms)', 2500, 1000, 10000),
      choice('preset', 'Message set', 'report', ['report', 'deploy', 'single']),
    ],
    render(target, { interval, preset }) {
      const doc = target.ownerDocument;
      const list = MESSAGE_SETS[String(preset)] ?? MESSAGE_SETS.report;
      const el = liveSpinner(doc, [
        ['size', 'lg'],
        ['label', 'Generating report'],
        ['messages', list ?? ''],
        ['message-interval', String(interval)],
      ]);
      const log = eventLog(doc);
      el.addEventListener('war-spinner-message-change', (event) => {
        const detail = (
          event as CustomEvent<{ message: string; index: number; total: number }>
        ).detail;
        log.add(`${detail.index + 1}/${detail.total}: ${detail.message}`);
      });
      target.append(card(doc, el, log.element));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', 'lg'],
      ['messages', 'Gathering records|Calculating totals|Almost ready'],
      ['message-interval', '2500'],
      ['label', 'Generating report'],
    ]),
);
