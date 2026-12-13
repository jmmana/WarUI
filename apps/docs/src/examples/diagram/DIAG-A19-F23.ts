import { diagramConnectionHandles } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F23',
  title: 'Connection handles',
  description: 'diagramConnectionHandles() gives a handle on each side.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramConnectionHandles({ x: 0, y: 0, width: 100, height: 50 }));
  },
});
