import {
  action,
  eventLog,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';
import type { WarSpinner } from '@warlockcode/warui';

export default spinnerExample(
  {
    featureId: 'SPIN-A09-F03',
    title: 'Deterministic lifecycle cleanup & inert / timer disposal',
    description:
      'Guarantees complete teardown inside `disconnectedCallback()` and `destroy()`: clearing pending timers, removing document listeners, and unconditionally removing `inert` from covered containers.',
    expectedBehavior:
      'Forcefully unmounting a blocking overlay spinner removes `inert` from sibling containers immediately and drops active timer count to 0.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const stage = panel(
        doc,
        paragraph(doc, 'Protected container content'),
        action(doc, 'Protected Action', () => log.add('Protected button clicked')),
      );
      const status = paragraph(doc, 'Idle: 0 active timers · 0 inert siblings');
      const log = eventLog(doc);
      let activeSpinner: WarSpinner | undefined;

      const updateInspector = (): void => {
        const inertCount = stage.querySelectorAll('[inert]').length;
        const timers = activeSpinner?.activeTimerCount ?? 0;
        status.textContent = `Active timers: ${timers} · Lingering inert nodes: ${inertCount}`;
      };

      const mountAndUnmount = (): void => {
        activeSpinner?.destroy();
        const el = liveSpinner(doc, [
          ['mode', 'overlay'],
          ['block-interaction', 'true'],
          ['cancelable', 'true'],
          ['show-elapsed-after-ms', '2000'],
          ['stall-timeout-ms', '4000'],
          ['label', 'Blocking route load'],
        ]);
        activeSpinner = el;
        stage.append(el);
        void el.updateComplete.then(() => {
          updateInspector();
          log.add(
            `Mounted blocking overlay (timers=${el.activeTimerCount}, inert=${stage.querySelectorAll('[inert]').length})`,
          );
          setTimeout(() => {
            el.destroy();
            updateInspector();
            log.add(
              `Force-unmounted via destroy() (timers=${el.activeTimerCount}, inert=${stage.querySelectorAll('[inert]').length})`,
            );
          }, 600);
        });
      };

      target.append(
        panel(
          doc,
          action(doc, 'Mount Blocking Spinner & Force-Unmount', mountAndUnmount),
          status,
          stage,
          log.element,
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['mode', 'overlay'],
      ['block-interaction', 'true'],
      ['cancelable', 'true'],
      ['label', 'Loading route'],
    ]),
);
