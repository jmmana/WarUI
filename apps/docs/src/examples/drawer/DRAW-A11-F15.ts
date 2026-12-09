import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F15',
  title: 'Stable styling hooks: data attributes and slot selectors',
  description: 'data-state, data-placement and parts are stable.',
  expected: 'The open state adds an outline through data-state.',
  setup: (drawer, log) => {
    drawer.className = 'themed';
    const style = drawer.ownerDocument.createElement('style');
    style.textContent = `.themed[data-state='open']::part(panel) { outline: 3px solid #7c3aed; outline-offset: -3px; }`;
    drawer.ownerDocument.defaultView?.queueMicrotask(() => drawer.after(style));
    log('stylesheet applied');
  },
});
