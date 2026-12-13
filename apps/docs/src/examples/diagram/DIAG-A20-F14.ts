import { diagramComponents, diagramLeaves, diagramRoots, diagramTopologicalOrder } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F14',
  title: 'Graph analysis',
  description: 'Topological order, components, roots and leaves.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const g = { nodes: ['a', 'b', 'c', 'd', 'x'].map((id) => ({ id })), edges: [{ from: 'a', to: 'b', weight: 1 }, { from: 'b', to: 'd', weight: 10 }, { from: 'a', to: 'c', weight: 2 }, { from: 'c', to: 'd', weight: 2 }] }; return { order: diagramTopologicalOrder(g), components: diagramComponents(g), roots: diagramRoots(g), leaves: diagramLeaves(g) }; })());
  },
});
