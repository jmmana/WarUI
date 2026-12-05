import { backToTopLocaleExample, callLocaleMethod, choice, setLocaleValue } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F01', title: 'Right-to-left mirroring',
  description: 'Resolve direction from the element, inherited page or locale and mirror keyboard movement.',
  expectedBehavior: 'Switch direction and verify logical placement and left/right section navigation.',
  controls: [choice('direction', 'Direction', 'rtl', ['ltr', 'rtl', 'auto'])],
  attributes: [['sections', 'h2']],
  setup(button, values) {
    button.setAttribute('dir', String(values.direction));
    setLocaleValue(button, 'locale', values.direction === 'rtl' ? 'ar' : 'en');
    return `Resolved ${String(callLocaleMethod(button, 'direction'))}; ArrowLeft moves ${String(callLocaleMethod(button, 'arrowMove', 'ArrowLeft'))}.`;
  },
});
