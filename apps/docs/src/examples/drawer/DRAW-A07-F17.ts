import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F17',
  title: 'Stacked and nested drawer push transitions',
  description: 'A parent moves back while its child is open.',
  expected: 'The parent shifts 4rem and returns when the child closes.',
  attributes: [['size', '18rem']],
  setup: (drawer, log) => {
    const other = drawer.ownerDocument.createElement('war-drawer');
    other.size = '14rem';
    other.heading = 'Child';
    other.append('Second drawer');
    other.addEventListener('war-state-change', (event) => {
      log(`second: ${event.detail.current}`);
    });
    drawer.style.setProperty('--war-drawer-stack-offset', '4rem');
    const open = drawer.ownerDocument.createElement('button');
    open.textContent = 'Open second drawer';
    open.onclick = () => void other.show();
    drawer.append(open, other);
  },
});
