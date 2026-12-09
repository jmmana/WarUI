import {
  backToTopLocaleExample,
  choice,
  setLocaleValue,
  callLocaleMethod,
} from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F05',
  title: 'Bidirectional text isolation',
  description:
    'Keep mixed Arabic and Latin labels in a stable visual and reading order.',
  expectedBehavior:
    'Switch direction policy and inspect the isolated mixed-script label.',
  controls: [
    choice('direction', 'Text direction', 'auto', ['auto', 'ltr', 'rtl']),
  ],
  setup(button, values) {
    setLocaleValue(button, 'bidi', String(values.direction));
    button.label = 'WarUI 2026 — مرحبا';
    return `Label direction: ${String(callLocaleMethod(button, 'directionForLabel', button.label))}; isolate: ${String(button.isolate)}.`;
  },
});
