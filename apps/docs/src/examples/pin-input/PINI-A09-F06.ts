import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A09-F06',
  title: 'Lazy features',
  expectedBehavior: 'Helpers load when asked.',
  controls: [],
  attributes: () => [['value', '123456']],
  setup: (el, { say, button }) => {
    button('Load theme tools', async () =>
      say(Object.keys((await el.loadFeature('theme')) as object).join(', ')),
    );
  },
});
