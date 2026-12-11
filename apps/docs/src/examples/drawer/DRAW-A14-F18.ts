import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F18',
  title: 'Migration guides from other drawer APIs',
  description:
    "An independently written guide maps common concepts from other popular UI libraries' drawer, sheet and off-canvas components to WarDrawer props, events and slots. Examples include anchor or side to placement, onClose to onOpenChange with a reason, and visible to open. An interactive mapper converts a sample configuration on the page.",
  expected:
    'The mapper shows the WarDrawer equivalent code and renders it live. Differences in behaviour, such as default focus handling, are listed with notes.',
});
