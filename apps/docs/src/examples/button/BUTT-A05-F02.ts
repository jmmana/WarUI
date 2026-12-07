import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F02',
  title: 'Keyboard semantics',
  description: 'Enter activates on keydown and Space on keyup.',
  expectedBehavior:
    'Holding Enter does not repeat and Escape cancels a Space hold.',
  attributes: [],
  setup(element, log) {
    let count = 0;
    Object.assign(element, {
      onActivate: () => log(`activated ${++count}`),
      onActivateIgnored: ({ reason }: { reason: string }) =>
        log(`ignored: ${reason}`),
    });
  },
});
