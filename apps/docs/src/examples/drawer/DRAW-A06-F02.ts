import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F02',
  title: 'Subtitle and description text',
  description: 'Add a line of explanation under the title.',
  expected: 'The description is shown and linked to the dialog.',
  attributes: [
    ['heading', 'Edit profile'],
    ['description', 'Changes are visible to your team.'],
  ],
});
