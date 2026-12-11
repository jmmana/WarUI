import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F25',
  title: 'Edge policy when a port is removed',
  description: 'Removing a port removes its connectors, or is blocked while connectors remain.',
  expectedBehavior: 'Press Connect, then Remove port: with block the port stays, with remove the port and its connector go.',
  controls: [
    { name: 'policy', label: 'Policy', type: 'select', default: 'remove', options: [{ value: 'remove', label: 'remove' }, { value: 'block', label: 'block' }] }
  ],
  actions: [
    { label: 'Connect out to in', run: (el) => { el.model.addConnector({ id: 'c1', source: { nodeId: 'a', portId: 'out' }, target: { nodeId: 'b', portId: 'in' } }); } },
    { label: 'Remove port out', run: (el) => { el.removePort('a', 'out'); } },
  ],
  events: ['port-remove', 'port-connect'],
  options: (values) => (({ ports: { visibility: 'always', connect: true, removePolicy: values.policy === 'block' ? 'block' : 'remove' } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
