import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F20',
  title: 'Push Layout Reflow During Resize',
  description: 'Resizing a docked drawer reflows the page beside it.',
  expected:
    'Drag the edge: the content next to the drawer narrows as the drawer grows.',
  attributes: [
    ['mode', 'permanent'],
    ['placement', 'start'],
    ['resizable', true],
    ['size', '14rem'],
  ],
});
