import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F02',
  title: 'Percentage and Viewport-Relative Size',
  description: 'Size relative to the viewport.',
  expected: 'The drawer takes 40% of the width and follows window resizing.',
  attributes: [['size', '40%']],
});
