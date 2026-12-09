import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F21',
  title: 'Mount and unmount lifecycle with transitions',
  description:
    'Content mounts before the enter transition and leaves after the exit one.',
  expected:
    'content-ready precedes after-open; content-destroyed follows after-close.',
  attributes: [['destroy-on-close', true]],
  setup: (drawer, log) => {
    const template = drawer.ownerDocument.createElement('template');
    template.innerHTML = '<p>Lazy content</p><input aria-label="Lazy field" />';
    drawer.append(template);
  },
});
