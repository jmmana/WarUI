import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F13',
  title: 'Promise auto loading',
  description: 'A thenable returned by onActivate drives the loading state.',
  expectedBehavior: 'Activating loads until the promise settles.',
  attributes: [],
  setup(element, log) {
    Object.assign(element, {
      onActivate: () => new Promise<void>((done) => setTimeout(done, 1200)),
    });
    element.addEventListener('war-state-change', (event) =>
      log((event as CustomEvent<{ to: string }>).detail.to),
    );
  },
});
