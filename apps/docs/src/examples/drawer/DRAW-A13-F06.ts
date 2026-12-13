import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F06',
  title: 'SolidJS adapter with fine-grained reactivity',
  description:
    "The Solid adapter exposes WarDrawer and createDrawer, mapping core snapshots to Solid signals. Updates are fine-grained, so props must never be destructured. Portal rendering uses Solid's Portal component.",
  expected:
    "Toggling the drawer does not increment the parent's execution counter. Only the bound DOM nodes update.",
});
