import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F07',
  title: 'Active layer for new elements',
  description: 'New nodes land on the active layer.',
  expectedBehavior:
    'Add node puts a new card on the layer chosen in the control.',
  controls: [
    {
      name: 'activeLayer',
      label: 'Active layer',
      type: 'select',
      default: 'notes',
      options: [
        { value: 'default', label: 'default' },
        { value: 'notes', label: 'notes' },
      ],
    },
  ],
  init(el) {
    el.addLayer('notes');
  },
  apply: (el, v) => {
    el.activeLayer = String(v.activeLayer);
  },
  readout: (el) =>
    `nodes ${el.model.nodes.length} | last on ${el.getNodeLayer(el.model.nodes[el.model.nodes.length - 1]!.id)}`,
  actions: [
    {
      label: 'Add node',
      run: (el) =>
        el.addNode({
          id: `n${el.model.nodes.length}`,
          type: 'process',
          x: 60 + el.model.nodes.length * 10,
          y: 160,
          width: 120,
          height: 60,
          data: { label: 'New' },
        }),
    },
  ],
});
