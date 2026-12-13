import { diagramGroupReflow } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F13',
  title: 'Reflow neighbours',
  description: 'diagramGroupReflow() shifts nearby nodes when a group resizes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramGroupReflow([{ id: 'r', x: 400, y: 0, width: 10, height: 10 }], { x: 0, y: 0, width: 300, height: 300 }, { dw: -100, dh: 0 }));
  },
});
