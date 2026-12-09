import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F04',
  title: 'Mini variant rail',
  description: 'A docked rail uses rail-size.',
  expected: 'The drawer is 4rem wide until expanded.',
  attributes: [
    ['mode', 'permanent'],
    ['size', '14rem'],
    ['collapsed', true],
    ['rail-size', '4rem'],
  ],
  actions: [['Toggle rail', (d) => (d.collapsed = !d.collapsed)]],
});
