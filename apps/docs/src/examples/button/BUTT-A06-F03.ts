import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F03',
  title: 'Polymorphic as',
  description: 'as renders a div or span with button semantics.',
  expectedBehavior: 'The div is focusable and activates with Enter and Space.',
  attributes: [['as', 'div']],
  setup(element, log) {
    element.addEventListener('war-click', () => log('clicked'));
  },
});
