import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F08',
  title: 'Typed API and events',
  description:
    'Use generated framework declarations for the component props, methods, custom-element parts, and typed event details.',
  apiName: 'WarBackToTopProps / CustomEvent<WarScrollEndDetail>',
  controls: [
    frameworkControl('event', 'Event detail', 'status and position', [
      'status and position',
      'visibility and reason',
    ]),
  ],
  attributes() {
    return [['show-label', true]];
  },
  run(values) {
    return `event: ${String(values['event'])}`;
  },
});
