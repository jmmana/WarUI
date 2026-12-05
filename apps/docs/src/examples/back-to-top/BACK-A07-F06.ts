import { backToTopLocaleExample, choice, setLocaleValue, callLocaleMethod } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F06', title: 'Native numbering systems',
  description: 'Display localized digits while preserving numeric values for API consumers.',
  expectedBehavior: 'Choose a numbering system and compare formatted digits with the unchanged value.',
  controls: [choice('system', 'Numbering system', 'arab', ['arab', 'latn', 'deva'])],
  setup(button, values) {
    setLocaleValue(button, 'locale', 'en');
    setLocaleValue(button, 'numberingSystem', String(values.system));
    return `Value 2026 → ${String(callLocaleMethod(button, 'formatNumber', 2026))}; normalized input: ${String(callLocaleMethod(button, 'normalizeInput', '٢٠٢٦'))}.`;
  },
});
