import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F19',
  title: 'Content-Height Snap Point',
  description: 'auto is a valid snap point that fits the content.',
  expected:
    'The sheet opens at content height; arrows on the handle move to larger snaps.',
  attributes: [
    ['placement', 'bottom'],
    ['resizable', true],
    ['snap-points', 'auto,60%,90%'],
  ],
});
