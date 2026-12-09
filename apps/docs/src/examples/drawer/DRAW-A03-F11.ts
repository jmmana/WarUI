import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F11',
  title: 'Handle Double-Click Reset and Auto-Fit',
  description: 'Double-click the handle to fit the content again.',
  expected:
    'Drag the edge, then double-click it: the drawer returns to the width of its content.',
  attributes: [
    ['resizable', true],
    ['size', 'auto'],
  ],
});
