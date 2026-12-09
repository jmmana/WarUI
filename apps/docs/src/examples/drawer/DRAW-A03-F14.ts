import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F14',
  title: 'Drag-to-Collapse Threshold',
  description: 'Releasing the handle below the threshold collapses to a rail.',
  expected: 'Drag narrower than 120px and release: it becomes a rail.',
  attributes: [
    ['mode', 'permanent'],
    ['size', '14rem'],
    ['resizable', true],
    ['collapse-threshold', '120'],
  ],
  actions: [['Expand', (d) => (d.collapsed = false)]],
});
