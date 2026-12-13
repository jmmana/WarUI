import { diagramJsonSync } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F07',
  title: 'Model JSON panel',
  description: 'diagramJsonSync() validates edited JSON before updating the canvas.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['{"nodes":[],"edges":[]}', '{"nodes":1}', '{'].map((j) => diagramJsonSync(j)));
  },
});
