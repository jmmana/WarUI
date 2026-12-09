import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F07',
  title: 'Pointer-Draggable Resize Handle',
  description: 'Drag the edge to resize.',
  expected: 'Drag the bar on the inner edge; the log shows each new size.',
  attributes: [['resizable', true]],
});
