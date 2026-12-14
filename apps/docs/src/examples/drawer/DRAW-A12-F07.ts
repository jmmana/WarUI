import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F07',
  title: 'Passive event listeners',
  description:
    'Touch, wheel and scroll listeners registered by the drawer are passive wherever the drawer does not need to cancel the event. Where cancellation is required, a non-passive listener is attached only to the drag handle and only while a drag is active.',
  expected:
    'At rest, every listener in the inspector is passive. During an active drag, one non-passive move listener appears on the handle and disappears on release. Body scrolling stays smooth.',
});
