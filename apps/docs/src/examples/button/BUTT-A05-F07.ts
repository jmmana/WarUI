import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F07',
  title: 'Double click protection',
  description: 'double-click-guard drops activations inside the window.',
  expectedBehavior: 'Rapid clicks log ignored: double-click.',
  attributes: [['double-click-guard', '800']],
  setup(element, log) {
    let count = 0;
    Object.assign(element, {
      onActivate: () => log(`activated ${++count}`),
      onActivateIgnored: ({ reason }: { reason: string }) =>
        log(`ignored: ${reason}`),
    });
  },
});
