import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F14',
  title: 'Snap points for bottom sheets',
  description: 'Dragging a sheet settles on a snap point.',
  expected:
    'Release near a height and the sheet snaps to it; snap-change is logged.',
  attributes: [
    ['swipe-to-close', true],
    ['placement', 'bottom'],
    ['size', '60%'],
    ['snap-points', '30%,60%,90%'],
    ['snap-index', '1'],
  ],
});
