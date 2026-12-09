import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F05',
  title: 'Velocity (fling) threshold',
  description: 'A quick flick closes even when short.',
  expected: 'A fast short flick closes; a slow short drag returns.',
  attributes: [
    ['swipe-to-close', true],
    ['velocity-threshold', '0.3'],
    ['swipe-threshold', '0.9'],
  ],
});
