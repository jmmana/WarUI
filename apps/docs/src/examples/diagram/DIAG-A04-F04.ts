import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F04',
  title: 'Port visibility modes',
  description: 'Ports can be always visible, shown on hover, only on selected nodes, while connecting, or hidden.',
  expectedBehavior: 'With hover, ports appear when the pointer is over one; with connecting they appear while you drag.',
  controls: [
    { name: 'visibility', label: 'Visibility', type: 'select', default: 'selected', options: [{ value: 'always', label: 'always' }, { value: 'hover', label: 'hover' }, { value: 'selected', label: 'selected' }, { value: 'connecting', label: 'connecting' }, { value: 'hidden', label: 'hidden' }] }
  ],
  events: ['port-enter', 'port-leave'],
  select: ['a'],
  options: (values) => (({ ports: { visibility: String(values.visibility), connect: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
