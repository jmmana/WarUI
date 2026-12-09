import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F01',
  title: 'Modal backdrop on/off',
  description: 'Turn the backdrop on or off.',
  expected: 'Choose none and the drawer opens without a backdrop.',
  attributes: [['backdrop', 'none']],
});
