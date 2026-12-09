import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F06',
  title: 'Soft disabled',
  description: 'soft-disabled stays focusable and suppresses activation.',
  expectedBehavior: 'The button takes focus but no click is logged.',
  attributes: [['soft-disabled', true]],
  setup(element, log) {
    let count = 0;
    element.addEventListener('war-click', () => log(`clicks: ${++count}`));
  },
});
