import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F19',
  title: 'Propagation control',
  description: 'propagation stop keeps events away from clickable containers.',
  expectedBehavior: 'The container handler does not run.',
  attributes: [['propagation', 'stop']],
  setup(element, log) {
    element.addEventListener('war-click', () => log('button only'));
    queueMicrotask(() =>
      element.parentElement?.addEventListener('click', () => log('container')),
    );
  },
});
