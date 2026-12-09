import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F03',
  'Deterministic lifecycle cleanup & zero-leak disposal (`disconnectedCallback`)',
  'Cleans up pointer/window drag listeners, `MutationObserver`, and `MediaQueryList` listeners cleanly inside `disconnectedCallback` and allows safe re-attachment without duplicate listeners or memory le',
  {
    setup: async (demo) => {
      const { log, button, make, show } = demo;
      button('Remove and check', async () => {
        const b = make({
          width: '200',
          height: '80',
          'show-size-badge': 'always',
        });
        await b.updateComplete;
        b.remove();
        log(
          `timers ${b.pendingTimers}, observers ${JSON.stringify((b.constructor as unknown as { getSharedObserverStats(): unknown }).getSharedObserverStats())}`,
        );
      });
    },
    code: "button('Remove and check', async () => { const b = make({ width: '200', height: '80', 'show-size-badge': 'always' }); await b.updateComplete; b.remove(); log(`timers ${b.pendingTimers}, observers ${JSON.stringify((b.constructor as unknown as { getSharedObserverStats(): unknown }).getSharedObserverStats())}`); });",
  },
);
