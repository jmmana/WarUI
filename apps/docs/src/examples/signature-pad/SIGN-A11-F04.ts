import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A11-F04',
  'Memory and cleanup',
  'Removing the element releases its timers and observers.',
  {
    setup: async ({ s, log, button }) => {
      button('Remove', async () => {
        s.remove();
        await new Promise((done) => setTimeout(done, 20));
        log(`pending timers ${s.pendingTimers}`);
        log(
          JSON.stringify(
            (
              s.constructor as unknown as { getSharedObserverStats(): unknown }
            ).getSharedObserverStats(),
          ),
        );
      });
    },
    code: "button('Remove', async () => { s.remove(); await new Promise((done) => setTimeout(done, 20)); log(`pending timers ${s.pendingTimers}`); log(JSON.stringify((s.constructor as unknown as { getSharedObserverStats(): unknown }).getSharedObserverStats())); });",
  },
);
