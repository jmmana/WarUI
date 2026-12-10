import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F20',
  title: 'Locale bundle loading and fallback chain',
  description: 'Regional tags fall back to the language bundle.',
  expectedBehavior: 'es-MX shows the Spanish labels.',
  code: '<war-toaster lang="es-MX"></war-toaster>',
  run({ toast, region, button, log }) {
    region.setAttribute('lang', 'es-MX');
    button('Show', () => {
      toast('Hola', { duration: 60000 });
      setTimeout(
        () =>
          log(
            region
              .shadowRoot!.querySelector('[part=close]')!
              .getAttribute('aria-label')!,
          ),
        300,
      );
    });
  },
});
