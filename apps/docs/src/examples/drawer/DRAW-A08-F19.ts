import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F19',
  title: 'Nested and stacked drawers',
  description: 'Each level traps focus and returns it.',
  expected: 'Close the child: focus returns to its button.',
  attributes: [['heading', 'Parent']],
  setup: (drawer, log) => {
    const child = drawer.ownerDocument.createElement('war-drawer');
    child.heading = 'Child';
    child.size = '14rem';
    child.append('Nested level');
    const open = drawer.ownerDocument.createElement('button');
    open.textContent = 'Open child';
    open.onclick = () => void child.show();
    drawer.append(open, child);
  },
});
