import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F14',
  title: 'CSS class overrides for transitions',
  description: 'Override the transition with a class and ::part.',
  expected: 'This instance transitions more slowly with linear easing.',
  setup: (drawer, log) => {
    drawer.className = 'demo-drawer';
    const style = drawer.ownerDocument.createElement('style');
    style.textContent = `.demo-drawer::part(panel) { transition-duration: 700ms; transition-timing-function: linear; }`;
    drawer.ownerDocument.defaultView?.queueMicrotask(() => drawer.after(style));
    log('styles applied through ::part(panel)');
  },
});
