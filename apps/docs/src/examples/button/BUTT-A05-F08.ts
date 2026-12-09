import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F08',
  title: 'Debounce',
  description: 'debounce-ms with debounce-mode controls when the handler runs.',
  expectedBehavior: 'Only the last click of a burst runs the handler.',
  attributes: [
    ['debounce-ms', '500'],
    ['debounce-mode', 'trailing'],
  ],
  setup(element, log) {
    let count = 0;
    Object.assign(element, {
      onActivate: () => log(`activated ${++count}`),
      onActivateIgnored: ({ reason }: { reason: string }) =>
        log(`ignored: ${reason}`),
    });
  },
});
