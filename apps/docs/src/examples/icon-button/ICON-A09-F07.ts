import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import { guardIconButton, type WarIconButton } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F07',
    title: 'Error boundaries and recovery',
    description:
      'A throwing callback becomes an error state and an error event; retry recovers.',
    expectedBehavior: 'The component shows an error state and recovers.',
    controls: [choice('fault', 'Fault', 'throw', ['throw', 'none'])],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
      ]) as HTMLElement & WarIconButton;
      const log = readout(doc, '');
      const guard = guardIconButton(btn);
      let broken = v.fault === 'throw';
      const risky = (): string => {
        if (broken) throw new Error('custom tooltip failed');
        return 'ok';
      };
      guard.run(risky);
      log.textContent = `failures=${guard.failures} error="${guard.lastError}"`;
      const retry = iconButton(doc, 'Retry', [['icon', 'check']]);
      retry.addEventListener('war-icon-button-click', () => {
        broken = false;
        const ok = guard.retry();
        log.textContent = `retry ok=${String(ok)} failures=${guard.failures}`;
      });
      target.append(retry);
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
    ]),
);
