import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A11-F05',
  'Many instances on one page',
  'Many instances share styles and one resize observer.',
  {
    setup: async ({ s, log, button, make }) => {
      button('Add 50', async () => {
        const start = performance.now();
        const list = Array.from({ length: 50 }, () => make());
        await Promise.all(list.map((node) => node.updateComplete));
        log(`50 more in ${Math.round(performance.now() - start)}ms`);
        log(
          JSON.stringify(
            (
              s.constructor as unknown as { getSharedObserverStats(): unknown }
            ).getSharedObserverStats(),
          ),
        );
      });
    },
    code: "button('Add 50', async () => { const start = performance.now(); const list = Array.from({ length: 50 }, () => make()); await Promise.all(list.map((node) => node.updateComplete)); log(`50 more in ${Math.round(performance.now() - start)}ms`); log(JSON.stringify((s.constructor as unknown as { getSharedObserverStats(): unknown }).getSharedObserverStats())); });",
  },
);
