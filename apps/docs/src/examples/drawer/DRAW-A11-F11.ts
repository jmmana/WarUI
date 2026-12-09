import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F11',
  title: 'Per-slot class name overrides',
  description: 'A class on the host plus ::part targets each region.',
  expected: 'Header, body and close button are restyled.',
  setup: (drawer, log) => {
    drawer.className = 'themed';
    const style = drawer.ownerDocument.createElement('style');
    style.textContent = `.themed::part(header) { background: #fde68a; color: #111827; } .themed::part(body) { font-style: italic; } .themed::part(close-button) { border: 2px solid currentColor; }`;
    drawer.ownerDocument.defaultView?.queueMicrotask(() => drawer.after(style));
    log('stylesheet applied');
  },
});
