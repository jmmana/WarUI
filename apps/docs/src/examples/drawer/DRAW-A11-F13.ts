import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F13',
  title: 'Scoped and nested theme regions',
  description: 'Tokens inherit from any ancestor.',
  expected: 'The drawer takes the colours of its region.',
  attributes: [['contained', true]],
  setup: (drawer, log) => {
    drawer.ownerDocument.defaultView?.queueMicrotask(() => {
      drawer.parentElement?.style.setProperty(
        '--war-drawer-background',
        '#064e3b',
      );
      drawer.parentElement?.style.setProperty('--war-drawer-color', '#ecfdf5');
    });
    log('region theme set');
  },
});
