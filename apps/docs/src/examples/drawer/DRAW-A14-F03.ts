import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F03',
  title: 'Typed props, events and slots',
  description:
    'WarDrawer ships full TypeScript definitions for props, event payloads, slot props and imperative methods. The docs example has a typed editor so readers can see type errors and autocompletion live. Strong types catch misconfiguration at compile time, before the runtime warnings.',
  expected:
    'Invalid presets show inline type diagnostics while the last valid preview stays rendered. Hovering onOpenChange shows a payload with open:boolean and reason:WarDrawerCloseReason.',
});
