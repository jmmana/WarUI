import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F11',
  title: 'Preserved width',
  description: 'The width is locked while loading to avoid layout shift.',
  expectedBehavior: 'Activating shows the spinner without changing the width.',
  attributes: [['loading-text', 'Saving']],
  setup(element, log) {
    Object.assign(element, {
      onActivate: () => new Promise<void>((done) => setTimeout(done, 1200)),
    });
    element.addEventListener('war-state-change', (event) =>
      log((event as CustomEvent<{ to: string }>).detail.to),
    );
  },
});
