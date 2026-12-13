import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F14',
  title: 'Port groups and shared defaults',
  description: 'A port group defines defaults shared by its members.',
  expectedBehavior: 'Both input ports take their shape and direction from the group.',
  controls: [
    { name: 'shape', label: 'Group shape', type: 'select', default: 'square', options: [{ value: 'circle', label: 'circle' }, { value: 'square', label: 'square' }, { value: 'diamond', label: 'diamond' }, { value: 'triangle', label: 'triangle' }] }
  ],
  events: ['port-connect'],
  options: (values) => (({ ports: { visibility: 'always', connect: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'i1', x: 0, y: 0, side: 'left', group: 'in', label: 'I1' }, { id: 'i2', x: 0, y: 0, side: 'left', group: 'in', label: 'I2' }], extra: { portGroups: { in: { direction: 'input', shape: String(values.shape), size: 10 } } } },
    ]);
  },
});
