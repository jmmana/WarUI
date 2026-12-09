import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F09',
  title: 'Background inertness for modal drawers',
  description: 'The page behind cannot be clicked or focused.',
  expected: 'The page button logs nothing while the drawer is open.',
  actions: [['Page button', (_, log) => log('page clicked')]],
});
