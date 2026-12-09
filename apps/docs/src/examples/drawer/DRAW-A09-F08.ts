import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F08',
  title: 'App bar coordination (clipped vs full-height)',
  description: 'An inset token clips the drawer below an app bar.',
  expected:
    'The drawer starts under the 3rem app bar and the bar stays visible.',
  attributes: [['contained', true]],
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-inset-top', '3rem');
    drawer.ownerDocument.defaultView?.queueMicrotask(() => {
      const bar = drawer.ownerDocument.createElement('div');
      bar.textContent = 'App bar';
      bar.style.cssText = 'position:absolute;inset:0 0 auto 0;block-size:3rem';
      drawer.parentElement?.append(bar);
    });
    log('clipped below the app bar');
  },
});
