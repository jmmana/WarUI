import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F21',
  title: 'Misuse diagnostics',
  description: 'Development mode warns once per misuse with a stable code.',
  expectedBehavior: 'target without href is reported once.',
  attributes: [['target', '_blank']],
  setup(element, log) {
    element.addEventListener('war-button-dev-warning', (event) =>
      log((event as CustomEvent<{ code: string }>).detail.code),
    );
  },
});
