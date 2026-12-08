import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F10',
  title: 'Portals and micro-frontends',
  description:
    'Mount separate component instances in independent application shells and containers while retaining scoped styles and native semantics.',
  apiName: 'container / scoped registration / custom element',
  controls: [
    frameworkControl('apps', 'Application instances', '2', ['1', '2']),
  ],
  attributes() {
    return [['position', 'bottom-end']];
  },
  run(values) {
    return `apps: ${String(values['apps'])}`;
  },
});
