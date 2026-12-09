import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F03',
  title: 'Content-Based (Auto) Size',
  description: 'Let the content decide the width.',
  expected: 'The drawer is only as wide as its content needs.',
  attributes: [['size', 'auto']],
});
