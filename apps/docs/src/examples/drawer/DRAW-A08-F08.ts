import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F08',
  title: 'Focus restoration on close',
  description: 'Focus returns to what opened the drawer.',
  expected: 'After closing, the Open drawer button is focused again.',
});
