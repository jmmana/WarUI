import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F06',
  title: 'Axis-Aware Sizing for Top and Bottom Placements',
  description: 'Size means height for top and bottom drawers.',
  expected: 'The drawer rises from the bottom 40% tall and full width.',
  attributes: [
    ['placement', 'bottom'],
    ['size', '40%'],
  ],
});
