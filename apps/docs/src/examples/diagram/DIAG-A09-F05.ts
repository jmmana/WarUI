import { diagramCollapsedEdges } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F05',
  title: 'Edges on collapse',
  description: 'diagramCollapsedEdges() redirects and merges edges of hidden children.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramCollapsedEdges([{ id: 'e1', from: 'a', to: 'z' }, { id: 'e2', from: 'b', to: 'z' }], ['g'], (id) => (id === 'a' || id === 'b' ? 'g' : null)));
  },
});
