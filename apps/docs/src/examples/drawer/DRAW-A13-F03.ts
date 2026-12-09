import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F03',
  title: 'Vue 3 adapter with v-model:open',
  description:
    '<WarDrawer v-model:open> is sugar over open plus the update:open event.',
  expected:
    'Open and close it: the open-change event reports each transition once and v-model follows.',
  attributes: [
    ['placement', 'right'],
    ['heading', 'Settings'],
  ],
});
