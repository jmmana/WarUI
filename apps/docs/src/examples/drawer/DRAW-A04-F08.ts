import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F08',
  title: 'Drag regions: handle-only, whole surface and no-drag exclusions',
  description: 'drag-region and data-no-drag control where a drag starts.',
  expected:
    'In handle mode only the grabber and header drag; the marked box never does.',
  attributes: [
    ['swipe-to-close', true],
    ['placement', 'bottom'],
    ['size', '60%'],
  ],
  controls: [
    {
      name: 'drag-region',
      label: 'Drag region',
      type: 'select',
      default: 'surface',
      options: [
        { value: 'surface', label: 'surface' },
        { value: 'handle', label: 'handle' },
      ],
    },
  ],
  setup: (drawer, log) => {
    const box = drawer.ownerDocument.createElement('p');
    box.dataset.noDrag = '';
    box.textContent = 'No-drag area';
    drawer.append(box);
  },
});
