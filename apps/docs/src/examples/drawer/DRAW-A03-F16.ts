import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F16',
  title: 'Gesture Dragging Between Snap Points',
  description: 'Drag the sheet from stop to stop.',
  expected:
    'Drag the top bar and release: the sheet settles on the nearest stop and logs it.',
  attributes: [
    ['placement', 'bottom'],
    ['snap-points', '25%,50%,90%'],
    ['resizable', true],
  ],
});
