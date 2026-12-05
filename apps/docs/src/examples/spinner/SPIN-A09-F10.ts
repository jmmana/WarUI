import type { WarSpinnerStallDetail } from '@warlockcode/warui';
import {
  action,
  card,
  eventLog,
  liveSpinner,
  num,
  panel,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F10',
    title: 'Watchdog / stall timeout event (stallTimeoutMs, war-spinner-stall)',
    description:
      'Emits `war-spinner-stall` once with `{ elapsedMs, value }` when `spinning` remains active past `stall-timeout-ms` without progress advancement, and resets whenever progress advances or spinning stops.',
    expectedBehavior:
      'After the configured timeout without progress, `war-spinner-stall` fires once; advancing progress resets the watchdog timer.',
    controls: [num('stallTimeoutMs', 'Stall Timeout (ms)', 2000, 500, 10000)],
    render(target, { stallTimeoutMs }) {
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['determinate', true],
        ['value', '20'],
        ['show-value', true],
        ['spinning', 'false'],
        ['stall-timeout-ms', String(stallTimeoutMs)],
        ['label', 'Uploading report'],
      ]);
      const log = eventLog(doc);

      spinner.addEventListener('war-spinner-stall', (event) => {
        const detail = (event as CustomEvent<WarSpinnerStallDetail>).detail;
        log.add(
          `war-spinner-stall fired (elapsedMs=${detail.elapsedMs}, value=${String(detail.value)})`,
        );
      });

      const buttons = doc.createElement('div');
      buttons.style.display = 'flex';
      buttons.style.flexWrap = 'wrap';
      buttons.style.gap = 'var(--war-space-xs)';
      buttons.append(
        action(doc, 'Start Stalled Operation', () => {
          spinner.value = 20;
          spinner.spinning = true;
          log.add(`Started watchdog (${String(stallTimeoutMs)} ms)`);
        }),
        action(doc, 'Advance Progress (+15%)', () => {
          spinner.value = Math.min(100, spinner.resolvedValue + 15);
          log.add(`Progress advanced to ${spinner.resolvedValue}% (timer reset)`);
        }),
        action(doc, 'Stop', () => {
          spinner.spinning = false;
          log.add('Stopped spinning (watchdog cleared)');
        }),
      );

      target.append(panel(doc, buttons, card(doc, spinner), log.element));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '20'],
      ['stall-timeout-ms', '2000'],
      ['label', 'Uploading report'],
    ]),
);
