import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A06-F05',
  title: 'Exposed parts',
  expectedBehavior: 'Parts can be styled from outside.',
  controls: [],
  attributes: () => [
    ['groups', '3-3'],
    ['value', '123456'],
  ],
  setup: (el, { target }) => {
    el.classList.add('pin-parts');
    const style = target.ownerDocument.createElement('style');
    style.textContent = '.pin-parts::part(cell) { border-width: 3px; }';
    target.append(style);
  },
});
