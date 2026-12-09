import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F16',
  title: 'Popovers, menus and selects inside drawers',
  description: 'Selects and popovers work inside a modal drawer.',
  expected:
    'Both the list and the popover open above the drawer and can be used.',
  setup: (drawer) => {
    const box = drawer.ownerDocument.createElement('div');
    box.innerHTML =
      '<select aria-label="Status"><option>Open</option><option>Closed</option></select> <button popovertarget="drawer-pop">Popover</button><div id="drawer-pop" popover>Popover content</div>';
    drawer.append(box);
  },
});
