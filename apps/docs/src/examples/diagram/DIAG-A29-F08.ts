import { DiagramHarnessModel } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F08',
  title: 'Gesture plans',
  description: 'dragPlan() and connectPlan() give realistic pointer sequences.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const h = new DiagramHarnessModel([{ id: 'a', x: 0, y: 0, width: 100, height: 40, label: 'Alpha', testId: 'qa-a', selected: true }, { id: 'b', x: 300, y: 0, width: 100, height: 40 }]); return { drag: h.dragPlan('a', 30, 0), connect: h.connectPlan('a', 'b') }; })());
  },
});
