import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F20',
  title: 'State change events',
  description:
    'war-before-state-change is cancelable and war-state-change reports the source.',
  expectedBehavior: 'Each transition is logged with its source.',
  attributes: [],
  setup(element, log) {
    Object.assign(element, {
      onActivate: () => new Promise<void>((done) => setTimeout(done, 1200)),
    });
    element.addEventListener('war-state-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
