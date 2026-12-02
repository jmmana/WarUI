import {
  card,
  check,
  eventLog,
  liveSpinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F07',
    title: 'Lifecycle events',
    description:
      'Raises `war-show`, `war-hide`, `war-timeout` and `war-modechange` with the reason and the elapsed time. Events never move focus.',
    expectedBehavior:
      'Each change appends one line with its reason and elapsed milliseconds; a `timeout` of 3 seconds logs once.',
    controls: [check('active', 'Active', true)],
    render(target, { active }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Loading'],
        ['timeout', '3000'],
        ...(active ? [] : ([['active', 'false']] as const)),
      ]);
      const log = eventLog(doc);
      for (const name of ['show', 'hide', 'timeout'])
        spinner.addEventListener(`war-${name}`, (event) => {
          const { reason, elapsed } = (event as CustomEvent<{ reason: string; elapsed: number }>).detail;
          log.add(`${name}: ${reason}, ${elapsed} ms`);
        });
      target.append(card(doc, spinner, log.element));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Loading'],
      ['timeout', '3000'],
    ]),
);
