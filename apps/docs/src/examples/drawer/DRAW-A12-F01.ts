import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F01',
  title: 'Lazy mounting on first open',
  description: 'Template content mounts on the first open.',
  expected: 'content-ready is logged only on the first open.',
  setup: (drawer, log) => {
    const template = drawer.ownerDocument.createElement('template');
    template.innerHTML =
      '<p>Heavy content</p><input aria-label="Lazy field" />';
    drawer.append(template);
  },
});
