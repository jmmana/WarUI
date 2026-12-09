import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F18',
  title: 'Nested (stacked) drawers',
  description: 'A drawer opened from inside another.',
  expected:
    'The child stacks above and the parent shifts back; Escape closes only the child.',
  attributes: [['size', '20rem']],
  setup: (drawer, log) => {
    const other = drawer.ownerDocument.createElement('war-drawer');
    other.size = '14rem';
    other.heading = 'Child';
    other.append('Second drawer');
    other.addEventListener('war-state-change', (event) => {
      log(`second: ${event.detail.current}`);
    });
    const open = drawer.ownerDocument.createElement('button');
    open.textContent = 'Open second drawer';
    open.onclick = () => void other.show();
    drawer.append(open, other);
  },
});
