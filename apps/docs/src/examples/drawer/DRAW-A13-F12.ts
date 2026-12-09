import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F12',
  title: 'Route-rendered drawers (drawer as nested route)',
  description: 'The URL decides whether the drawer and its content show.',
  expected: 'The link opens the route drawer.',
  attributes: [
    ['hash', 'item-42'],
    ['heading', 'Item 42'],
  ],
  actions: [['Visit item route', () => (location.hash = 'item-42')]],
});
