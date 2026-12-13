import { diagramFromMatrix } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F07',
  title: 'Adjacency matrix',
  description: 'diagramFromMatrix() turns non-zero cells into edges.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramFromMatrix([[0, 2], [1, 0]], ['x', 'y']).edges);
  },
});
