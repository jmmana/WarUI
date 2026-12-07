import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F12',
  title: 'Spinner delay and minimum',
  description: 'spinner-delay and spinner-min-duration avoid flicker.',
  expectedBehavior: 'The spinner appears after 200ms and stays at least 500ms.',
  attributes: [
    ['spinner-delay', '200'],
    ['spinner-min-duration', '500'],
  ],
  setup(element, log) {
    Object.assign(element, {
      onActivate: () => new Promise<void>((done) => setTimeout(done, 1200)),
    });
    element.addEventListener('war-state-change', (event) =>
      log((event as CustomEvent<{ to: string }>).detail.to),
    );
  },
});
