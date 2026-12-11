import { diagramNodeSlot } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F12',
  title: 'Framework node content',
  description: 'The slot gets geometry from the core.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramNodeSlot({ id: 'a', x: 10, y: 20, width: 120, height: 50 }, (n) => `<card>${n.id}</card>`));
  },
});
