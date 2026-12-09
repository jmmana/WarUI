import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F14',
  title: 'Keyboard resizing via an accessible separator handle',
  description: 'The handle is a focusable separator with a value.',
  expected: 'Arrows resize, Home and End jump, Enter resets.',
  attributes: [['resizable', true]],
});
