import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F09',
  title: 'Disable animation globally and for tests',
  description: 'Setting the duration token on any ancestor turns motion off.',
  expected: 'The drawer opens and closes with no transition.',
  setup: (drawer, log) => {
    // Put this on :root to disable every drawer, for example in tests.
    drawer.ownerDocument.defaultView?.queueMicrotask(() =>
      drawer.parentElement?.style.setProperty('--war-drawer-duration', '0ms'),
    );
    log('ancestor sets --war-drawer-duration: 0ms');
  },
});
