import { diagramFromDot, diagramFromEdgeList } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F19',
  title: 'Graph format adapters',
  description: 'diagramFromDot() and diagramFromEdgeList() convert open formats.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ dot: diagramFromDot('digraph {\n a -> b;\n b -> c;\n}'), json: diagramFromEdgeList({ nodes: [{ id: 'a' }], links: [{ source: 'a', target: 'b' }] }) });
  },
});
