import { DiagramHarnessModel } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F07',
  title: 'Harness queries',
  description: 'DiagramHarnessModel finds elements by id, label or test id.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const h = new DiagramHarnessModel([{ id: 'a', x: 0, y: 0, width: 100, height: 40, label: 'Alpha', testId: 'qa-a', selected: true }, { id: 'b', x: 300, y: 0, width: 100, height: 40 }]); return [h.find({ label: 'Alpha' })?.id, h.find({ testId: 'qa-a' })?.id, h.state('a')]; })());
  },
});
