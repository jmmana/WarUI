import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A04-F05',
  title: 'Native disabled',
  description: 'disabled sets the native attribute and leaves the tab order.',
  expectedBehavior: 'The button cannot be focused or activated.',
  attributes: [['disabled', true]],
  setup(element, log) {
    let count = 0;
    element.addEventListener('war-click', () => log(`clicks: ${++count}`));
  },
});
