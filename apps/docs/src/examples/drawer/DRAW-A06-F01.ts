import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F01',
  title: 'Header with title and accessible name',
  description: 'A title that also names the drawer.',
  expected: 'The heading is shown and used as the accessible name.',
  attributes: [['heading', 'Edit profile']],
});
