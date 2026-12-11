import { createDiagramModel } from '@warlockcode/warui-core';
import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F28',
  title: 'Large-scale selection performance',
  description: 'Selecting thousands of nodes is one event.',
  expectedBehavior:
    'Select 3000 cards: the readout shows the count and how long it took.',
  controls: [],
  init(el) {
    el.model = createDiagramModel({
      nodes: Array.from({ length: 3000 }, (_, i) => ({
        id: `n${i}`,
        type: 'process',
        x: (i % 60) * 40,
        y: Math.floor(i / 60) * 30,
        width: 30,
        height: 20,
      })),
      connectors: [],
    }) as typeof el.model;
    el.virtualizationEnabled = true;
  },
  readout: (el) =>
    `selected ${el.getSelection().length} of ${el.model.nodes.length}`,
  actions: [
    { label: 'Select all', run: (el) => el.selectAll() },
    { label: 'Invert', run: (el) => el.invertSelection() },
    { label: 'Clear', run: (el) => el.clearSelection() },
  ],
});
