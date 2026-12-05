import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F03',
  title: 'Angular integration',
  description:
    'Use the standalone Angular wrapper with typed inputs, outputs, content projection, and zone-independent event handling.',
  apiName: 'WarBackToTop / inputs / outputs / EventCallback',
  controls: [
    frameworkControl('showOnUp', 'Visibility input', 'true', ['true', 'false']),
  ],
  attributes(values) {
    return [['show-on-up', String(values['showOnUp']) === 'true']];
  },
  run(values) {
    return `showOnUp: ${String(values['showOnUp'])}`;
  },
});
