import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F02',
  title: 'Direction inheritance from document and ancestors',
  description: 'The drawer reads dir from its ancestors.',
  expected: 'Inside an RTL wrapper the end drawer opens from the left.',
  setup: (drawer, log) => {
    drawer.ownerDocument.defaultView?.queueMicrotask(() => {
      drawer.parentElement?.setAttribute('dir', 'rtl');
      log('ancestor dir=rtl');
    });
  },
});
