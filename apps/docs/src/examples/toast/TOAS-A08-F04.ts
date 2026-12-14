import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F04',
  title: 'Runtime locale switching',
  description: 'Change the language while toasts are on screen.',
  expectedBehavior:
    'Switching lang relabels visible toasts without recreating them.',
  code: "region.setAttribute('lang', 'es');",
  run({ toast, region, button, log }) {
    toast.info('Switch the language', { duration: 60000 });
    for (const lang of ['en', 'es'])
      button(lang, () => {
        region.setAttribute('lang', lang);
        setTimeout(
          () =>
            log(
              `${lang}: ${region.shadowRoot!.querySelector('[part=close]')!.getAttribute('aria-label')}`,
            ),
          200,
        );
      });
  },
});
