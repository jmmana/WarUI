import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F15',
  title: 'Single-pointer alternative to drag resizing',
  description: 'Offer buttons for each size.',
  expected: 'Click a size button: no dragging needed.',
  attributes: [['resizable', true]],
  inside: [
    ['Narrow', (d) => (d.size = '14rem')],
    ['Wide', (d) => (d.size = '32rem')],
  ],
});
