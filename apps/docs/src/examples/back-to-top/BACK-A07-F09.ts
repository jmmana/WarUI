import { backToTopLocaleExample, choice, setLocaleValue, callLocaleMethod } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F09', title: 'Currency and unit localization',
  description: 'Format amounts with locale-aware currency and measurement units, including conversion hints.',
  expectedBehavior: 'Change currency and unit preferences and inspect localized symbols and unit names.',
  controls: [choice('currency', 'Currency', 'EUR', ['EUR', 'USD', 'JPY']), choice('unit', 'Distance unit', 'kilometer', ['kilometer', 'mile']), choice('system', 'Unit system', 'metric', ['metric', 'imperial'])],
  setup(button, values) {
    setLocaleValue(button, 'locale', 'de-DE');
    setLocaleValue(button, 'currency', String(values.currency));
    setLocaleValue(button, 'unit', String(values.unit));
    setLocaleValue(button, 'unitSystem', String(values.system));
    return `42 → ${String(callLocaleMethod(button, 'formatMeasure', 42))}`;
  },
});
