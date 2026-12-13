import { diagramNodeSlot } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F10',
  title: 'Framework node templates',
  description: 'diagramNodeSlot() gives position and size to the framework content.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramNodeSlot({ id: 'a', x: 10, y: 20, width: 120, height: 50 }, (n) => `<card>${n.id}</card>`));
  },
});
