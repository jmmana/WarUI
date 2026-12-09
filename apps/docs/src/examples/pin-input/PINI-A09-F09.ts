import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A09-F09',
  title: 'Container responsiveness',
  expectedBehavior: 'Boxes shrink with the container.',
  controls: [],
  attributes: () => [
    ['resize-mode', 'fit'],
    ['length', '8'],
  ],
  setup: (el, { button }) => {
    button('Narrow', () => (el.style.inlineSize = '14rem'));
    button('Wide', () => (el.style.inlineSize = '100%'));
  },
});
