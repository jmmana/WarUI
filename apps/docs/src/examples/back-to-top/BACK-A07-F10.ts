import { backToTopLocaleExample, choice, setLocaleValue, callLocaleMethod } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F10', title: 'Locale-aware ordering and labels',
  description: 'Sort labels with the locale collator and shorten long text at grapheme boundaries.',
  expectedBehavior: 'Compare Swedish ordering and a shortened mixed-script label.',
  controls: [choice('locale', 'Locale', 'sv', ['sv', 'en', 'de'])],
  setup(button, values) {
    setLocaleValue(button, 'locale', String(values.locale));
    setLocaleValue(button, 'abbreviate', true);
    setLocaleValue(button, 'maxChars', 10);
    const labels = callLocaleMethod(button, 'sortLabels', ['ä', 'z', 'a']) as string[];
    return `Sorted: ${labels.join(', ')}; shortened: ${String(callLocaleMethod(button, 'formatLabel', 'International Warlock Components'))}.`;
  },
});
