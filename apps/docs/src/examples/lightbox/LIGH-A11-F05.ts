import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F05',
  'Many instances on one page',
  'Many viewers share one resize observer and stay empty until opened.',
  {
    setup: async ({ log, button, make }) => {
      const { WarLightbox } = await import('@warlockcode/warui');
      button('Add 50 closed viewers', () => {
        const start = performance.now();
        for (let i = 0; i < 50; i++) make({ mode: 'dock' });
        log(`created in ${(performance.now() - start).toFixed(1)} ms`);
        setTimeout(() => log(WarLightbox.getSharedObserverStats()), 100);
      });
    },
    code: "const { WarLightbox } = await import('@warlockcode/warui');\nbutton('Add 50 closed viewers', () => { const start = performance.now(); for (let i = 0; i < 50; i++) make({ mode: 'dock' }); log(`created in ${(performance.now() - start).toFixed(1)} ms`); setTimeout(() => log(WarLightbox.getSharedObserverStats()), 100); });",
  },
);
