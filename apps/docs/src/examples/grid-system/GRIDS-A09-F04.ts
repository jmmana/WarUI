import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A09-F04',
  'Memory and cleanup',
  'Releases listeners, timers, observers, workers and caches when the element is removed, and survives being moved or re-attached with no leaks over thousands of cycles.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Remove from the page', () => {
        const n = s.constructor as typeof s.constructor & {
          getSharedObserverStats(): unknown;
        };
        const before = JSON.stringify(n.getSharedObserverStats());
        s.remove();
        log(
          `observers before ${before}, after ${JSON.stringify(n.getSharedObserverStats())}, timers ${s.pendingTimers}`,
        );
      });
    },
    code: "button('Remove from the page', () => { const n = s.constructor as typeof s.constructor & { getSharedObserverStats(): unknown }; const before = JSON.stringify(n.getSharedObserverStats()); s.remove(); log(`observers before ${before}, after ${JSON.stringify(n.getSharedObserverStats())}, timers ${s.pendingTimers}`); });",
  },
);
