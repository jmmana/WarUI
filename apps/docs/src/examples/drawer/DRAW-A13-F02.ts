import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F02',
  title: 'React adapter (controlled and uncontrolled)',
  description:
    '<WarDrawer open onOpenChange> follows parent state; defaultOpen leaves it uncontrolled.',
  expected:
    'Open and close it: the open-change event reports each transition once.',
  attributes: [
    ['placement', 'right'],
    ['heading', 'Settings'],
  ],
});
