import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F21',
  title: 'Mounting strategy: lazy, keep-mounted and destroy-on-close',
  description: 'Template content mounts on first open.',
  expected:
    'content-ready fires on first open; with destroy-on-close the field empties and content-destroyed fires.',
  controls: [
    {
      name: 'destroy-on-close',
      label: 'Destroy on close',
      type: 'checkbox',
      default: false,
    },
  ],
  setup: (drawer, log) => {
    const template = drawer.ownerDocument.createElement('template');
    template.innerHTML = '<p>Lazy content</p><input aria-label="Lazy field" />';
    drawer.append(template);
  },
});
