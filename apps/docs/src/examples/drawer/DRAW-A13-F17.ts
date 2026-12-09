import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F17',
  title: 'Shadow DOM compatibility: portals, styles and focus',
  description: 'The drawer works inside another shadow root.',
  expected: 'It opens, traps focus and restores it from within a shadow root.',
  actions: [
    [
      'Open inside a shadow root',
      (d, log) => {
        const host = d.ownerDocument.createElement('div');
        d.parentElement?.append(host);
        const root = host.attachShadow({ mode: 'open' });
        const inner = d.ownerDocument.createElement('war-drawer');
        inner.heading = 'In shadow DOM';
        inner.innerHTML = '<input aria-label="Inner field">';
        inner.addEventListener('war-after-close', () => host.remove());
        root.append(inner);
        void inner.show();
        log('opened in shadow root');
      },
    ],
  ],
});
