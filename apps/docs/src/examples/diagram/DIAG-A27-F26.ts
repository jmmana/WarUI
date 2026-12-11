import { DiagramHarnessModel } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F26',
  title: 'Harness for app tests',
  description: 'DiagramHarnessModel finds nodes and plans gestures without internal DOM.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const h = new DiagramHarnessModel([{ id: 'a', x: 0, y: 0, width: 100, height: 40, label: 'Alpha' }]); return { found: h.find({ label: 'Alpha' })?.id, drag: h.dragPlan('a', 20, 0).length }; })());
  },
});
