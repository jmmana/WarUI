import { diagramFromAdjacency } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F06',
  title: 'Adjacency map',
  description: 'diagramFromAdjacency() reads a map of neighbours with metadata.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramFromAdjacency({ a: ['b', 'c'], b: ['c'] }, { a: { text: 'Alpha' } }));
  },
});
