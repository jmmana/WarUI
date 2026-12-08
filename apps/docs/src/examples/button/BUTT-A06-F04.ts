import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F04',
  title: 'Composition with as-child',
  description: 'as-child applies button behaviour to your own element.',
  expectedBehavior: 'The child anchor stays in your DOM with no wrapper.',
  label: '',
  attributes: [['as-child', true]],
  setup(element, log) {
    const link = element.ownerDocument.createElement('a');
    link.href = '#child';
    link.textContent = 'My own link';
    element.replaceChildren(link);
    element.addEventListener('war-click', () => log('child activated'));
  },
});
