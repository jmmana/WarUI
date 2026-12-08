import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F01',
  title: 'Plain JavaScript usage',
  description:
    'Use a standard custom element with markup attributes, JavaScript properties, multiple instances, and bubbling DOM events.',
  apiName: '<war-back-to-top> / addEventListener / scrollToTop()',
  controls: [frameworkControl('instances', 'Instances', '2', ['1', '2'])],
  attributes() {
    return [['show-label', true]];
  },
  run(values) {
    return `instances: ${String(values['instances'])}`;
  },
});
