import { DiagramEventRecorder } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F15',
  title: 'Event sequences',
  description: 'sawSequence() asserts the order of events.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramEventRecorder(); ['dragStart', 'nodeMoved', 'dragEnd'].forEach((n) => r.record(n)); return [r.sawSequence(['dragStart', 'nodeMoved', 'dragEnd']), r.sawSequence(['dragEnd', 'dragStart'])]; })());
  },
});
