import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F13',
  title: 'Nested drawers',
  description: 'Open a drawer from a drawer.',
  expected: 'The second drawer stacks above; Escape closes only the top one.',
  setup: (drawer, log) => {
    const child = drawer.ownerDocument.createElement('war-drawer');
    child.heading = 'Second drawer';
    child.size = '14rem';
    child.scrollLock = drawer.scrollLock;
    child.append('Escape closes only this one.');
    const open = drawer.ownerDocument.createElement('button');
    open.textContent = 'Open second drawer';
    open.onclick = () => void child.show();
    child.addEventListener('war-after-close', (event) => {
      event.stopPropagation();
      const locked = document.documentElement.style.overflow === 'hidden';
      log(`second closed, page locked: ${locked}`);
    });
    child.addEventListener('war-open-change', (event) =>
      event.stopPropagation(),
    );
    drawer.append(open, child);
  },
});
