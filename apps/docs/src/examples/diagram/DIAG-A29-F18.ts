import { diagramGenerateGraph } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F18',
  title: 'Graph generator',
  description: 'diagramGenerateGraph() builds reproducible test graphs.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['tree', 'dag', 'cyclic', 'dense', 'disconnected', 'nested'] as const).map((s) => { const g = diagramGenerateGraph(s, 50, 3); return [s, g.nodes.length, g.edges.length]; }));
  },
});
