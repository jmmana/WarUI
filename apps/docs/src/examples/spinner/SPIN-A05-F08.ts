import {
  action,
  attrs,
  card,
  check,
  eventLog,
  liveSpinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F08',
    title: 'Keyboard Escape cancellation hook',
    description:
      'Supports `cancelable="true"` on long-running operations so pressing `Escape` or clicking Cancel emits `war-cancel` and restores focus to the triggering control.',
    expectedBehavior:
      'Clicking Start shows the spinner; pressing `Escape` or clicking Cancel emits `war-cancel`, hides the spinner, and returns focus to the Start button.',
    controls: [check('cancelable', 'Cancelable', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['label', 'Exporting CSV'],
        ['label-placement', 'end'],
        ['active', 'false'],
        ...attrs(values, { cancelable: 'cancelable' }),
      ]);
      const log = eventLog(doc);
      const start = action(doc, 'Start Long Task', () => {
        el.active = true;
        log.add('Task started (press Escape or Cancel)');
      });
      el.addEventListener('war-cancel', (event) => {
        const detail = (event as CustomEvent<{ elapsed: number }>).detail;
        log.add(`war-cancel after ${detail.elapsed}ms`);
        el.active = false;
      });
      target.append(card(doc, start, el, log.element));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['cancelable', true],
      ['cancel-label', 'Cancel'],
      ['label', 'Exporting CSV'],
    ]),
);
