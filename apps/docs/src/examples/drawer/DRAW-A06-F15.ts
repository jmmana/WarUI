import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F15',
  title: 'Lazy body rendering and content lifecycle',
  description: 'Mount heavy content only when first opened.',
  expected:
    'content-ready is logged on the first open and content-destroyed after closing.',
  attributes: [['destroy-on-close', true]],
  setup: (drawer) => {
    const template = drawer.ownerDocument.createElement('template');
    template.innerHTML = '<p>Created on first open.</p>';
    drawer.append(template);
  },
});
