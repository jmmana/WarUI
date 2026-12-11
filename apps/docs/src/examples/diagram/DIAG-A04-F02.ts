import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F02',
  title: 'Port position: side, offset and absolute placement',
  description: 'A port sits on a side with an offset from 0 to 1, or at absolute node-local x and y.',
  expectedBehavior: 'Change the offset: the output port slides along the right side. The bottom port uses absolute coordinates.',
  controls: [
    { name: 'offset', label: 'Offset along side (%)', type: 'number', default: 50, min: 0, max: 100 }
  ],
  events: ['port-connect'],
  options: (values) => (({ ports: { visibility: 'always', connect: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', offset: Number(values.offset) / 100, direction: 'output', label: 'Side' }, { id: 'abs', x: 30, y: 60, label: 'Absolute' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
