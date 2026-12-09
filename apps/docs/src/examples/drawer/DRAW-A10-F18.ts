import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F18',
  title: 'Nested and stacked drawers with mixed directions',
  description: 'Each drawer resolves its own direction.',
  expected: 'The parent opens from the right, the RTL child from the left.',
  setup: (drawer, log) => {
    const child = drawer.ownerDocument.createElement('war-drawer');
    child.dir = 'rtl';
    child.heading = 'RTL child';
    child.size = '14rem';
    const open = drawer.ownerDocument.createElement('button');
    open.textContent = 'Open RTL child';
    open.onclick = () => void child.show();
    drawer.append(open, child);
  },
});
