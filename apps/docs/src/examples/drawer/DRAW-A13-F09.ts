import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F09',
  title: 'Drawer stack and nested drawers',
  description: 'Drawers stack in opening order.',
  expected: 'Escape unwinds the stack one level at a time.',
  setup: (drawer, log) => {
    let parent: HTMLElement = drawer;
    for (const level of [2, 3]) {
      const child = drawer.ownerDocument.createElement('war-drawer');
      child.heading = `Level ${level}`;
      child.size = `${22 - level * 3}rem`;
      const open = drawer.ownerDocument.createElement('button');
      open.textContent = `Open level ${level}`;
      open.onclick = () => void child.show();
      parent.append(open, child);
      parent = child;
    }
  },
});
