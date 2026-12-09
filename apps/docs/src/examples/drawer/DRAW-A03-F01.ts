import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F01',
  title: 'Fixed Drawer Size',
  description: 'Give the drawer a fixed width.',
  expected: 'The drawer opens exactly 360px wide; the log reports that size.',
  attributes: [['size', '360px']],
});
