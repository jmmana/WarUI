import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F01',
  title: 'Native button default type',
  description: 'Without href the element is a button of type button.',
  expectedBehavior: 'It never submits a form by accident.',
  attributes: [],
  setup(element, log) {
    element.addEventListener('war-click', () => log('clicked'));
  },
});
