import { diagramGroupDetach } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F09',
  title: 'Drag out detaches',
  description: 'diagramGroupDetach() can require a modifier key.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([false, true].map((modifier) => diagramGroupDetach({ x: 400, y: 0, width: 10, height: 10 }, { x: 0, y: 0, width: 300, height: 300 }, { requireModifier: true, modifier })));
  },
});
