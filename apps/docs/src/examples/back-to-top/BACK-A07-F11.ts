import { backToTopLocaleExample, choice, setLocaleValue, callLocaleMethod } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F11', title: 'Pseudo-locale layout testing',
  description: 'Expand text and mirror layout in a reversible test-only pseudo locale.',
  expectedBehavior: 'Switch pseudo mode and check that the long label stays readable in the available space.',
  controls: [choice('mode', 'Pseudo locale', 'expand', ['off', 'expand', 'mirror', 'full'])],
  setup(button, values) {
    setLocaleValue(button, 'pseudoLocale', String(values.mode));
    const source = 'Return to the beginning';
    return `Visible preview: ${String(callLocaleMethod(button, 'formatLabel', source))}; screen-reader label remains ${source}.`;
  },
});
