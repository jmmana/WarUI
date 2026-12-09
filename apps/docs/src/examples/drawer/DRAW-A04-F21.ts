import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F21',
  title: 'Nested drawers and gesture arbitration',
  description: 'Only the drawer under the pointer takes the swipe.',
  expected: 'Swiping the child closes the child; the parent stays.',
  attributes: [
    ['swipe-to-close', true],
    ['size', '22rem'],
  ],
  setup: (drawer, log) => {
    const child = drawer.ownerDocument.createElement('war-drawer');
    child.swipeToClose = true;
    child.heading = 'Child';
    child.size = '14rem';
    child.append('Swipe me');
    const open = drawer.ownerDocument.createElement('button');
    open.textContent = 'Open child';
    open.onclick = () => void child.show();
    drawer.append(open, child);
  },
});
