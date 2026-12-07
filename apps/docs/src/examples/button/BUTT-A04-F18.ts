import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F18',
  title: 'State precedence',
  description: 'data-state reports one primary state from all flags.',
  expectedBehavior: 'The button reports disabled although it is also loading.',
  attributes: [
    ['disabled', true],
    ['loading', true],
    ['toggleable', true],
  ],
  setup(element, log) {
    requestAnimationFrame(() => {
      const { state } = (
        element as unknown as { getState(): { state: string } }
      ).getState();
      log(state);
    });
  },
});
