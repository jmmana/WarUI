import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F18',
  title: 'Before activate hook',
  description: 'onBeforeActivate can veto synchronously or asynchronously.',
  expectedBehavior: 'The check resolves false and the action is vetoed.',
  attributes: [],
  setup(element, log) {
    Object.assign(element, {
      onBeforeActivate: () => Promise.resolve(false),
      onActivateVetoed: ({ reason }: { reason: string }) =>
        log(`vetoed: ${reason}`),
    });
  },
});
