import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F09',
  title: 'Footer coordination',
  description: 'An inset token stops the drawer above a footer.',
  expected: 'The drawer ends above the 3rem footer.',
  attributes: [['contained', true]],
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-inset-bottom', '3rem');
    drawer.ownerDocument.defaultView?.queueMicrotask(() => {
      const footer = drawer.ownerDocument.createElement('div');
      footer.textContent = 'Page footer';
      footer.style.cssText =
        'position:absolute;inset:auto 0 0 0;block-size:3rem';
      drawer.parentElement?.append(footer);
    });
    log('stops above the footer');
  },
});
