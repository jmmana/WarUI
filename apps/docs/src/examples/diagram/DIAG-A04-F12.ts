import { createDiagramTransformExample, portModel } from '../../lib/diagram-transform-example.js';

export default createDiagramTransformExample({
  featureId: 'DIAG-A04-F12',
  title: 'Runtime port API: add, update and remove',
  description: 'addPort, updatePort and removePort change ports of a live node.',
  expectedBehavior: 'Press the buttons: a port is added to the Source node, renamed and removed.',
  controls: [

  ],
  actions: [
    { label: 'Add port', run: (el) => { el.addPort('a', { id: 'extra', x: 0, y: 0, side: 'bottom', label: 'Extra' }); } },
    { label: 'Rename port', run: (el) => { el.updatePort('a', 'extra', { label: 'Renamed' }); } },
    { label: 'Remove port', run: (el) => { el.removePort('a', 'extra'); } },
  ],
  events: ['port-add', 'port-update', 'port-remove'],
  options: (values) => (({ ports: { visibility: 'always', connect: true } })),
  apply(element, values) {
    portModel(element, [
      { id: 'a', x: 40, y: 60, label: 'Source', ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', x: 380, y: 60, label: 'Target', ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', label: 'In' }] },
    ]);
  },
});
