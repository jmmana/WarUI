import { diagramCodemod } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F18',
  title: 'Migration guide',
  description: 'diagramCodemod() rewrites renamed APIs in pasted code.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramCodemod('diagram.onNodeClick = f;\ndiagram.setNodes(list);'));
  },
});
