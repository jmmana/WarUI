import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F15',
  title: 'Menu trigger caret',
  description: 'caret and has-popup mark a menu trigger.',
  expectedBehavior: 'Activating toggles aria-expanded and rotates the caret.',
  label: 'Options',
  attributes: [
    ['caret', true],
    ['has-popup', 'menu'],
    ['expanded', 'false'],
  ],
  setup(element, log) {
    element.addEventListener('war-click', () => {
      const open = element.getAttribute('expanded') !== 'true';
      element.setAttribute('expanded', String(open));
      log(open ? 'expanded' : 'collapsed');
    });
  },
});
