import { DiagramScriptRecorder } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F16',
  title: 'Recorded scripts',
  description: 'DiagramScriptRecorder exports semantic steps.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const s = new DiagramScriptRecorder(); s.add('dragNode', 'a', 10, 0); s.add('connectPorts', 'a.out', 'b.in'); return s.toScript('reproduce bug'); })());
  },
});
