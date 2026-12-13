import { diagramTokenExplorer } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F17',
  title: 'Token explorer',
  description: 'diagramTokenExplorer() lists tokens, applies edits and exports CSS.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramTokenExplorer({ 'node.fill': 'surface', 'edge.stroke': 'line' }, { 'edge.stroke': 'accent' }));
  },
});
