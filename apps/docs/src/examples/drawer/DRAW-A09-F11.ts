import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F11',
  title: 'Auto-close on navigation in modal modes',
  description: 'close-on-navigate closes on link clicks.',
  expected: 'Click the link: the drawer closes with reason navigation.',
  attributes: [['close-on-navigate', true]],
  setup: (drawer, log) => {
    const link = drawer.ownerDocument.createElement('a');
    link.href = '#section';
    link.textContent = 'Go to section';
    drawer.append(link);
  },
});
