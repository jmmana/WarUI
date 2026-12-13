import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F15',
  title: 'Tree-shakable modules',
  description:
    'WarDrawer is split into side-effect-free entry points: core, gestures, focus trap, scroll lock and animations. Apps that import only the core do not ship gesture or animation code.',
  expected:
    'Toggling modules updates the import code snippet and the included-modules list. Unchecked modules show 0 bytes. The live drawer below works with only the selected features.',
});
