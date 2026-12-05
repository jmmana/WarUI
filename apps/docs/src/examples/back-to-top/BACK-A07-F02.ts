import { backToTopLocaleExample, choice, setLocaleValue } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F02', title: 'Replaceable messages',
  description: 'Override built-in labels by locale while retaining English fallback for missing keys.',
  expectedBehavior: 'Change language and inspect the label, tooltip and fallback message.',
  controls: [choice('language', 'Language', 'es', ['en', 'es', 'de'])],
  setup(button, values) {
    const language = String(values.language);
    setLocaleValue(button, 'locale', language);
    setLocaleValue(button, 'label', language === 'es' ? 'Ir al inicio' : language === 'de' ? 'Nach oben' : 'Back to top');
    setLocaleValue(button, 'tooltip', language === 'es' ? 'Volver al principio' : 'Return to the top');
    const invalid = callLocaleMethod(button, 'setMessages', language, { backToTopTooltip: language === 'es' ? 'Volver arriba' : 'Return to top' }) as Record<string, string[]>;
    const message = callLocaleMethod(button, 'formatMessage', 'backToTopTooltip');
    const fallback = callLocaleMethod(button, 'formatMessage', 'backToTopLoading');
    return `Message: ${String(message)}; missing key fallback: ${String(fallback)}; rejected: ${Object.keys(invalid).length}.`;
  },
});
