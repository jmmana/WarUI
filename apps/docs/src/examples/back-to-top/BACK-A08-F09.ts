import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F09',
  title: 'Data adapters',
  description:
    'Adapt application-specific page and scroll state into stable component attributes without changing the source model.',
  apiName: 'adapter / toViewState() / fromViewState()',
  controls: [
    frameworkControl('model', 'Application model', 'flat page state', [
      'flat page state',
      'nested route state',
    ]),
  ],
  attributes() {
    return [['show-on-up', true]];
  },
  run(values) {
    return `model: ${String(values['model'])}`;
  },
});
