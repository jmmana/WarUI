import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F11',
  title: 'Non native keyboard support',
  description: 'A span gets role button, tabindex and Space or Enter.',
  expectedBehavior: 'Space activates without scrolling the page.',
  attributes: [['as', 'span']],
  setup(element, log) {
    element.addEventListener('war-click', () => log('clicked'));
  },
});
