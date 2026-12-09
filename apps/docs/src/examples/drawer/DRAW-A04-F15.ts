import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F15',
  title: 'Velocity-aware snap skipping and sequential snapping',
  description: 'A flick moves one snap; a hard flick goes to the end.',
  expected: 'Flick gently for one step, hard to skip to the first or last.',
  attributes: [
    ['swipe-to-close', true],
    ['placement', 'bottom'],
    ['size', '60%'],
    ['snap-points', '25%,50%,75%,95%'],
    ['snap-index', '2'],
    ['velocity-threshold', '0.3'],
  ],
});
