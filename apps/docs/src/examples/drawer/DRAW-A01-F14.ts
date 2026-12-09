import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F14',
  title: 'Inline drawer contained in a bounded container',
  description: 'contained keeps the drawer inside its positioned parent.',
  expected: 'The drawer and backdrop stay inside the example box.',
  attributes: [
    ['contained', true],
    ['size', '14rem'],
  ],
});
