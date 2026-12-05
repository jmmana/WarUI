import { backToTopLocaleExample, choice, setLocaleValue, callLocaleMethod } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F03', title: 'Locale number formatting',
  description: 'Format scroll offsets, percentages and counts with a selected BCP 47 locale.',
  expectedBehavior: 'Switch locale and compare grouping and decimal separators.',
  controls: [choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'fr-FR'])],
  setup(button, values) {
    setLocaleValue(button, 'locale', String(values.locale));
    setLocaleValue(button, 'numberFormat', { maximumFractionDigits: 2 });
    return `1,234,567.89 → ${String(callLocaleMethod(button, 'formatNumber', 1234567.89))}; summary: ${button.describe()}`;
  },
});
