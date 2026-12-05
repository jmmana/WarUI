import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F04',
  title: 'Vue integration',
  description:
    'Use the Vue wrapper with typed props, emitted custom events, and slots for label or tooltip content.',
  apiName: 'WarBackToTop / props / emits / slots',
  controls: [
    frameworkControl('label', 'Visible label', 'Back to top', [
      'Back to top',
      'Return to page start',
    ]),
  ],
  attributes(values) {
    return [
      ['label', String(values['label'])],
      ['show-label', true],
    ];
  },
  run(values) {
    return `label slot: ${String(values['label'])}`;
  },
});
