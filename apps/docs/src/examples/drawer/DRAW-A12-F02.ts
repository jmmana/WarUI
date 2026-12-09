import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F02',
  title: 'Retain or unmount on close',
  description: 'destroy-on-close removes content; the default keeps it.',
  expected: 'Type, close, reopen: kept unless the box is checked.',
  controls: [
    {
      name: 'destroy-on-close',
      label: 'Unmount on close',
      type: 'checkbox',
      default: false,
    },
  ],
  setup: (drawer, log) => {
    const template = drawer.ownerDocument.createElement('template');
    template.innerHTML =
      '<p>Heavy content</p><input aria-label="Lazy field" />';
    drawer.append(template);
  },
});
