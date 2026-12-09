import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F17',
  title: 'Programmatic Snapping API',
  description: 'Move between stops from code.',
  expected: 'snapTo clamps out-of-range numbers and fires war-snap-change.',
  attributes: [
    ['placement', 'bottom'],
    ['snap-points', '25%,50%,90%'],
    ['resizable', true],
  ],
  inside: [
    ['Next', (drawer) => drawer.snapTo(drawer.snapIndex + 1)],
    ['Previous', (drawer) => drawer.snapTo(drawer.snapIndex - 1)],
  ],
});
