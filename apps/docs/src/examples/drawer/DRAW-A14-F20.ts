import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F20',
  title: 'Component changelog with live version comparison',
  description:
    'A changelog filtered to WarDrawer lists additions, fixes, deprecations and breaking changes by version, and each entry links to its demo. A version selector re-renders the live example with the behaviour of an earlier documented version, where the change can be shown, so readers can see what changed.',
  expected:
    'The list shows only entries in the selected range and types. Choosing a behaviour preview switches the example and labels it clearly as a historical version.',
});
