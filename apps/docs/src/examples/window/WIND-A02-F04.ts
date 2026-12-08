import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F04',
  title: 'Snap to edges and halves',
  description:
    'Dragging near an edge previews and applies half, quarter or full zones.',
  expected: 'Drag the title to a side or a corner of the stage and release.',
  attributes: [['snap', true]],
  windows: [{ snap: true, snapDistance: 30 }],
});
