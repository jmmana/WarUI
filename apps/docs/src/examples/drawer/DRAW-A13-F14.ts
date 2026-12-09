import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F14',
  title: 'Navigation blocking and beforeunload for dirty drawers',
  description: 'Ask before leaving the page with unsaved input.',
  expected: 'Type in Note, then try to reload: the browser asks first.',
  setup: (drawer, log) => {
    let dirty = false;
    drawer.addEventListener('input', () => (dirty = true));
    const guard = (event: Event) => {
      if (dirty && drawer.isConnected) event.preventDefault();
    };
    drawer.ownerDocument.defaultView?.addEventListener('beforeunload', guard);
    drawer.addEventListener('war-after-close', () => (dirty = false));
    log('beforeunload guard added');
  },
});
