import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F10',
  title: 'Pending lock',
  description: 'A returned promise locks the button until it settles.',
  expectedBehavior: 'Clicks during the work log ignored: pending.',
  attributes: [],
  setup(element, log) {
    Object.assign(element, {
      onActivate: () => new Promise<void>((done) => setTimeout(done, 1500)),
      onActivateIgnored: ({ reason }: { reason: string }) =>
        log(`ignored: ${reason}`),
      onSettled: () => log('settled'),
    });
  },
});
