import { DiagramHarnessModel } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F23',
  title: 'Test helper package',
  description: 'DiagramHarnessModel finds elements and plans gestures.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const h = new DiagramHarnessModel([{ id: 'a', x: 0, y: 0, width: 100, height: 40, label: 'Alpha' }, { id: 'b', x: 300, y: 0, width: 100, height: 40 }]); return { found: h.find({ label: 'Alpha' })?.id, connect: h.connectPlan('a', 'b').length }; })());
  },
});
