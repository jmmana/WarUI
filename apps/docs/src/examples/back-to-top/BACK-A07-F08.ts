import { backToTopLocaleExample, choice, setLocaleValue, callLocaleMethod } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F08', title: 'Runtime locale switching',
  description: 'Switch locale while preserving component state and focus and emitting one change event.',
  expectedBehavior: 'Change locale without moving the scroll position or losing focused controls.',
  controls: [choice('locale', 'Locale', 'es', ['en', 'es', 'ar'])],
  setup(button, values) {
    const previous = String(button.getAttribute('lang') ?? 'en');
    setLocaleValue(button, 'locale', String(values.locale));
    button.addEventListener('war-locale-change', (event) => {
      const detail = (event as CustomEvent<{ locale: string }>).detail;
      button.dispatchEvent(new CustomEvent('war-announce', { detail: { message: `Language changed to ${detail.locale}` } }));
    }, { once: true });
    const detail = callLocaleMethod(button, 'localeChange', previous) as { locale: string; direction: string };
    return `Active locale: ${detail.locale}; direction: ${detail.direction}; scroll and focus remain on the same instance.`;
  },
});
