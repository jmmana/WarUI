import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F27',
  title: 'Serializing ports and port references',
  description: 'Ports and the connectors that reference them survive a save and load round trip.',
  expectedBehavior: 'Press Save and reload: ports and connections return unchanged.',
  controls: [

  ],
  actions: [
    { label: 'Save and reload', run: (el) => { const json = el.saveToJSON(); el.loadFromJSON(json); } },
  ],
  events: ['port-connect'],
  options: (values) => (({ ports: { visibility: 'always', connect: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
    element.model.addConnector({ id: 'c1', source: { nodeId: 'a', portId: 'out' }, target: { nodeId: 'b', portId: 'in' } });
  },
});
