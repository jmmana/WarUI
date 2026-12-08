import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F02',
  title: 'Controlled state',
  description:
    'With controlled, interactions only ask; the open property decides.',
  expected:
    'Open drawer only asks; use Set open = true. Closing from inside logs war-open-change but the drawer stays open until the owner accepts the change.',
  attributes: [['controlled', true]],
  actions: [['Set open = true', (d) => (d.open = true)]],
  inside: [['Set open = false', (d) => (d.open = false)]],
});
