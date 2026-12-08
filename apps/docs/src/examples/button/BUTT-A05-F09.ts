import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F09',
  title: 'Throttle',
  description: 'throttle-ms limits the activation rate.',
  expectedBehavior: 'At most one activation per second runs.',
  attributes: [['throttle-ms', '1000']],
  setup(element, log) {
    let count = 0;
    Object.assign(element, {
      onActivate: () => log(`activated ${++count}`),
      onActivateIgnored: ({ reason }: { reason: string }) =>
        log(`ignored: ${reason}`),
    });
  },
});
