import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F03',
  title: 'Accessible name and description wiring',
  description: 'heading and description label the dialog.',
  expected:
    'The dialog is announced with the heading and then the description.',
  attributes: [
    ['heading', 'Delete project'],
    ['description', 'This cannot be undone.'],
  ],
});
