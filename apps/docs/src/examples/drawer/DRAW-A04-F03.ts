import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F03',
  title: 'Unified pointer input across mouse, touch and pen',
  description: 'One pointer event path serves every device.',
  expected: 'Swipe with mouse, finger or pen: the log shows pointerType.',
  attributes: [['swipe-to-close', true]],
});
