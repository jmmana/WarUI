import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F14',
  title: 'Success feedback',
  description: 'success-text is shown and announced after resolution.',
  expectedBehavior:
    'The label reads Saved and resets after the feedback duration.',
  attributes: [
    ['success-text', 'Saved'],
    ['feedback-duration', '2000'],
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
