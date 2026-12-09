import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F05',
  title: 'Responsive Size Map',
  description: 'Choose the size from the viewport width.',
  expected:
    'Below 640px the drawer is full width; from 640px 22rem; from 1100px 30rem.',
  setup: (drawer) => {
    drawer.sizeMap = { 0: '100%', 640: '22rem', 1100: '30rem' };
  },
});
