import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F15',
  title: 'Custom keyframe animations',
  description: 'Attach keyframes to the panel by lifecycle state.',
  expected: 'The panel bounces while opening.',
  setup: (drawer, log) => {
    drawer.className = 'demo-drawer';
    const style = drawer.ownerDocument.createElement('style');
    style.textContent = `@keyframes demo-bounce { 50% { scale: 1.04; } } .demo-drawer[data-state='opening']::part(panel) { animation: demo-bounce 400ms; } .demo-drawer { --war-drawer-duration: 400ms; }`;
    drawer.ownerDocument.defaultView?.queueMicrotask(() => drawer.after(style));
    log('styles applied through ::part(panel)');
  },
});
